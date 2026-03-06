import 'server-only';
import { query } from './db';
import { type RowDataPacket } from 'mysql2';

// Finance data scope: 'real' 为默认私有，'demo' 为演示。可通过环境变量 FINANCE_SCOPE 切换。
const FINANCE_SCOPE = process.env.FINANCE_SCOPE || 'real';

export interface FinancialSummary {
  monthlyIncome: number;
  fixedExpenses: number;
  variableExpenses: number;
  savingsGoal: number;
  currentBalance: number;
  dailyAllowance: number;
  hpPercentage: number;
  runwayDays?: number;
  plannedDailyFree?: number;
  daysRemaining: number;
  daysInMonth: number;
  disposableBalance?: number;
  hourlyWage: number;
  calculatedHourlyWage?: number; // Added calculated hourly wage
  leaveHours?: number; // Leave hours for the month
  insight?: string;
  fixedDetails?: { name: string, amount: number }[];
  variableDetails?: { name: string, amount: number, date: string }[];
  isEstimation?: boolean;
  lifeContext?: string;
  estimatedDailyBuffer?: number;
  isArchived?: boolean;
}

export async function getFinancialSummary(monthParam?: string, ignoreCache: boolean = false): Promise<FinancialSummary> {
  const now = new Date();
  const yearMonth = monthParam || now.toISOString().slice(0, 7); // YYYY-MM
  
  // Parse yearMonth to get date info for that specific month
  const [year, month] = yearMonth.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();

  // 0. Check for a cached snapshot for past months
    const snapshots = ignoreCache ? [] : await query<RowDataPacket[]>('SELECT details FROM financial_snapshots WHERE month = ? AND scope = ?', [yearMonth, FINANCE_SCOPE]);
  const isArchived = snapshots.length > 0;

  // If it's a past month and we have a snapshot, we might want to return it.
  const isCurrentMonth = yearMonth === now.toISOString().slice(0, 7);
  if (!isCurrentMonth && isArchived) {
      // Re-parse the JSON details and return it
      const snapshot = typeof snapshots[0].details === 'string' ? JSON.parse(snapshots[0].details) : snapshots[0].details;
      const currentYearMonth = now.toISOString().slice(0, 7);
      
      return {
        ...snapshot,
        isArchived: true,
        daysRemaining: yearMonth < currentYearMonth ? 0 : daysInMonth
      };
  }
  
  let daysRemaining = 0;

  if (isCurrentMonth) {
    daysRemaining = daysInMonth - now.getDate() + 1;
  } else {
    // If it's a past month, no days are remaining
    // If it's a future month, all days are remaining
    const currentYearMonth = now.toISOString().slice(0, 7);
    daysRemaining = yearMonth < currentYearMonth ? 0 : daysInMonth;
  }

  // 1. Get Income for current month
  const incomeRows = await query<RowDataPacket[]>('SELECT amount, leave_hours FROM salary_logs WHERE month = ? AND scope = ?', [yearMonth, FINANCE_SCOPE]);
  const monthlyIncome = incomeRows.length > 0 ? Number(incomeRows[0].amount) : 0;
  const leaveHours = incomeRows.length > 0 ? Number(incomeRows[0].leave_hours || 0) : 0;

  // 2. Get Fixed Expenses total and details
  const fixedRows = await query<RowDataPacket[]>('SELECT name, amount FROM fixed_expenses WHERE active = TRUE AND scope = ?', [FINANCE_SCOPE]);
  const fixedExpensesTotal = fixedRows.reduce((sum, row) => sum + Number(row.amount), 0);
  const fixedDetails = fixedRows.map(row => ({ name: row.name, amount: Number(row.amount) }));

  // 2.5 Get Memberships (Subscriptions) and amortize
  // Only get memberships that were active during this month
  const lastDayOfMonth = new Date(year, month, 0).toISOString().slice(0, 10);
  const firstDayOfMonth = `${yearMonth}-01`;
  
  const membershipRows = await query<RowDataPacket[]>(
    'SELECT name, price, durationMonths FROM memberships WHERE startDate <= ? AND endDate >= ?',
    [lastDayOfMonth, firstDayOfMonth]
  );
  let membershipMonthlyTotal = 0;
  membershipRows.forEach(row => {
      const monthly = Number(row.price) / (Number(row.durationMonths) || 1);
      membershipMonthlyTotal += monthly;
      fixedDetails.push({ name: `订阅: ${row.name}`, amount: monthly });
  });

  // 3. Get Variable Expenses (Purchased items + manual logs)
  const shoppingExpenseRows = await query<RowDataPacket[]>(
    'SELECT name, price, purchasedAt FROM shopping WHERE status = "purchased" AND DATE_FORMAT(purchasedAt, "%Y-%m") = ?',
    [yearMonth]
  );
  const shoppingTotal = shoppingExpenseRows.reduce((sum, row) => sum + Number(row.price || 0), 0);
  const variableDetails = shoppingExpenseRows.map(row => ({
    name: row.name,
    amount: Number(row.price || 0),
    date: row.purchasedAt instanceof Date ? row.purchasedAt.toISOString() : (row.purchasedAt ? String(row.purchasedAt) : '')
  }));

  // Also include manual expense logs that aren't categorized as '购物' (to avoid double counting if any exist)
  const manualExpenseRows = await query<RowDataPacket[]>(
    'SELECT name, amount, date FROM expense_logs WHERE scope = ? AND DATE_FORMAT(date, "%Y-%m") = ? AND (category != "购物" OR category IS NULL)',
    [FINANCE_SCOPE, yearMonth]
  );
  const manualTotal = manualExpenseRows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
  manualExpenseRows.forEach(row => {
    variableDetails.push({
        name: row.name,
        amount: Number(row.amount || 0),
        date: row.date instanceof Date ? row.date.toISOString() : (row.date ? String(row.date) : '')
    });
  });
  
  const variableExpenses = shoppingTotal + manualTotal;
  
  // Sort variable details by date
  variableDetails.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // 4. Get Settings
  // Fetch average salary if current month income is 0 to provide estimation
  let displayIncome = monthlyIncome;
  let isEstimation = false;
  if (monthlyIncome === 0) {
    const avgIncomeRows = await query<RowDataPacket[]>('SELECT AVG(amount) as avgAmount FROM salary_logs WHERE scope = ?', [FINANCE_SCOPE]);
    if (avgIncomeRows.length > 0 && avgIncomeRows[0].avgAmount !== null) {
        displayIncome = Number(avgIncomeRows[0].avgAmount);
        isEstimation = true;
    }
  }

  const settingsRows = await query<RowDataPacket[]>('SELECT settingKey, settingValue FROM financial_settings WHERE scope = ?', [FINANCE_SCOPE]);
  const settings: Record<string, string> = {};
  settingsRows.forEach(row => {
    settings[row.settingKey] = row.settingValue;
  });

  // Get Work Settings
  const workSettingsRows = await query<RowDataPacket[]>('SELECT settingKey, settingValue FROM work_settings WHERE scope = ?', [FINANCE_SCOPE]);
  const workSettings: Record<string, string> = {};
  workSettingsRows.forEach(row => {
    workSettings[row.settingKey] = row.settingValue;
  });

  const savingsGoal = Number(settings['monthly_savings_goal'] || 2000);
  const hourlyWageSetting = Number(settings['hourly_wage'] || 50);
  const lifeContext = settings['life_context'] || '';
  const estimatedDailyBuffer = Number(settings['estimated_daily_buffer'] || 0);
  
  // Calculate Hourly Wage if we have income and work settings
  let calculatedHourlyWage = hourlyWageSetting;
  if (monthlyIncome > 0) {
    const hoursPerDay = Number(workSettings['hours_per_day'] || 8);
    const daysPerWeek = Number(workSettings['work_days_per_week'] || 5);
    const expectedWorkHours = getExpectedWorkHours(yearMonth, daysPerWeek, hoursPerDay);
    
    if (expectedWorkHours > leaveHours) {
        calculatedHourlyWage = monthlyIncome / (expectedWorkHours - leaveHours);
    }
  }

  const internetTotal = Number(settings['prepaid_internet_total'] || 0);
  const internetMonths = Number(settings['prepaid_internet_months'] || 1);
  const internetMonthly = internetTotal / internetMonths;
  
  if (internetMonthly > 0) {
    fixedDetails.push({ name: '网络分摊', amount: internetMonthly });
  }

  // Current Balance calculation
  // Apply a "Virtual Buffer" for small daily expenses (meals, etc.) that the user might not log
  // Calculation change: We now reserve the buffer for the entire month to show "Extra" disposable income
  const fullMonthBuffer = daysInMonth * estimatedDailyBuffer;
  const bufferSpentSoFar = (now.getMonth() + 1 === month && now.getFullYear() === year) 
    ? now.getDate() * estimatedDailyBuffer 
    : 0;

  const totalFixed = fixedExpensesTotal + internetMonthly + membershipMonthlyTotal;
  
  // 1. 可动用总额：收入 - 固定支出 - 本月预留缓冲
  const totalAvailableAfterFixed = displayIncome - totalFixed - fullMonthBuffer;
  
  // 2. 当前盈余：扣除已花出的可变开支后剩余的现金（包含储蓄目标）
  const actualSurplus = totalAvailableAfterFixed - variableExpenses;

  // 3. 可自由支配余额：在当月储蓄目标计入后剩余的资金
  const disposableAfterSavings = totalAvailableAfterFixed - variableExpenses - savingsGoal;

  // Daily Allowance 基于扣除储蓄后的可自由支配余额
  const dailyAllowance = (disposableAfterSavings > 0 && daysRemaining > 0) ? disposableAfterSavings / daysRemaining : 0;

  // 4. “生活弹性” (Flex)：假设后续每日按计划均值支出，还能撑多久
  const plannedDailyFree = daysInMonth > 0 ? totalAvailableAfterFixed / daysInMonth : 0;
  const runwayDays = plannedDailyFree > 0 ? Math.max(0, disposableAfterSavings) / plannedDailyFree : 0;
  const flexRatio = (plannedDailyFree > 0 && daysRemaining > 0)
    ? (Math.max(0, disposableAfterSavings) / (plannedDailyFree * daysRemaining))
    : 0;
  // 显示分数：0~150 之间，100 表示正好覆盖剩余天数
  const hpPercentage = Math.max(0, Math.min(150, flexRatio * 100));

  return {
    monthlyIncome: displayIncome, // Use displayIncome which might be estimation
    fixedExpenses: totalFixed,
    variableExpenses,
    savingsGoal,
    currentBalance: actualSurplus, // 实时盈余，包含当月储蓄目标
    disposableBalance: disposableAfterSavings, // 扣除储蓄目标后的自由支配余额
    dailyAllowance,
    hpPercentage,
    runwayDays,
    plannedDailyFree,
    daysRemaining,
    daysInMonth,
    hourlyWage: calculatedHourlyWage,
    calculatedHourlyWage,
    leaveHours,
    fixedDetails,
    variableDetails,
    isEstimation,
    lifeContext,
    estimatedDailyBuffer,
    isArchived
  };
}

function getExpectedWorkHours(yearMonth: string, daysPerWeek: number, hoursPerDay: number): number {
    const [year, month] = yearMonth.split('-').map(Number);
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    let workDaysCount = 0;
    
    // Define which days are workdays based on daysPerWeek
    // 5 = Mon-Fri
    // 6 = Mon-Sat
    // 7 = All week
    // 5.5 = Mon-Fri + alternate Saturday (approx) or half Saturday
    
    for (let day = 1; day <= lastDayOfMonth; day++) {
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
        
        if (daysPerWeek >= 7) {
            workDaysCount++;
        } else if (daysPerWeek >= 6) {
            if (dayOfWeek !== 0) workDaysCount++; // Saturday included
        } else if (daysPerWeek >= 5.5) {
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                workDaysCount++;
            } else if (dayOfWeek === 6) {
                workDaysCount += 0.5; // Half Saturday
            }
        } else {
            // Default to Mon-Fri (5 days)
            if (dayOfWeek >= 1 && dayOfWeek <= 5) workDaysCount++;
        }
    }
    
    return workDaysCount * hoursPerDay;
}

export async function addFixedExpense(name: string, amount: number) {
  await query('INSERT INTO fixed_expenses (name, amount, active, scope) VALUES (?, ?, TRUE, ?)', [name, amount, FINANCE_SCOPE]);
}

export async function removeFixedExpense(id: number) {
  await query('UPDATE fixed_expenses SET active = FALSE WHERE id = ? AND scope = ?', [id, FINANCE_SCOPE]);
}

export async function getFixedExpenses() {
  return query<RowDataPacket[]>('SELECT id, name, amount FROM fixed_expenses WHERE active = TRUE AND scope = ?', [FINANCE_SCOPE]);
}

export async function getFinancialSnapshots() {
  return query<RowDataPacket[]>('SELECT * FROM financial_snapshots WHERE scope = ? ORDER BY month DESC', [FINANCE_SCOPE]);
}

export async function deleteFinancialSnapshot(month: string) {
  await query('DELETE FROM financial_snapshots WHERE month = ? AND scope = ?', [month, FINANCE_SCOPE]);
}


export async function logSalary(amount: number, month: string, leaveHours: number = 0) {
  const existing = await query<RowDataPacket[]>('SELECT id FROM salary_logs WHERE month = ? AND scope = ?', [month, FINANCE_SCOPE]);
    if (existing.length > 0) {
    await query('UPDATE salary_logs SET amount = ?, leave_hours = ? WHERE month = ? AND scope = ?', [amount, leaveHours, month, FINANCE_SCOPE]);
    } else {
    await query('INSERT INTO salary_logs (amount, month, leave_hours, scope) VALUES (?, ?, ?, ?)', [amount, month, leaveHours, FINANCE_SCOPE]);
    }

    // Automatically update hourly wage setting based on this salary log
    const workSettings = await getWorkSettings();
    const hoursPerDay = Number(workSettings['hours_per_day'] || 8);
    const daysPerWeek = Number(workSettings['work_days_per_week'] || 5);
    const expectedWorkHours = getExpectedWorkHours(month, daysPerWeek, hoursPerDay);
    
    if (expectedWorkHours > leaveHours) {
        const calculatedHourlyWage = amount / (expectedWorkHours - leaveHours);
        await updateSetting('hourly_wage', calculatedHourlyWage.toFixed(2));
    }
}

export async function logVariableExpense(name: string, amount: number, category: string, date: string) {
  await query('INSERT INTO expense_logs (name, amount, category, date, scope) VALUES (?, ?, ?, ?, ?)', [name, amount, category, date, FINANCE_SCOPE]);
}

export async function getVariableExpenses(month?: string) {
    if (month) {
    return query<RowDataPacket[]>('SELECT * FROM expense_logs WHERE scope = ? AND DATE_FORMAT(date, "%Y-%m") = ? ORDER BY date DESC', [FINANCE_SCOPE, month]);
    }
  return query<RowDataPacket[]>('SELECT * FROM expense_logs WHERE scope = ? ORDER BY date DESC LIMIT 100', [FINANCE_SCOPE]);
}

export async function getSettings() {
  return query<RowDataPacket[]>('SELECT * FROM financial_settings WHERE scope = ?', [FINANCE_SCOPE]);
}

export async function getWorkSettings() {
  const rows = await query<RowDataPacket[]>('SELECT * FROM work_settings WHERE scope = ?', [FINANCE_SCOPE]);
    const settings: Record<string, string> = {};
    rows.forEach(row => {
        settings[row.settingKey] = row.settingValue;
    });
    return settings;
}

export async function updateWorkSetting(key: string, value: string) {
  await query('INSERT INTO work_settings (settingKey, settingValue, scope) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE settingValue = VALUES(settingValue)', [key, value, FINANCE_SCOPE]);
}

export async function archiveFinancialMonth(month: string) {
    const summary = await getFinancialSummary(month, true); // Use ignoreCache = true to recalculate
    
    // Calculate total buffer spent/reserved
    const daysInMonth = summary.daysInMonth;
    const bufferSpent = (summary.estimatedDailyBuffer || 0) * daysInMonth;

    await query(`
      INSERT INTO financial_snapshots (
        month, scope, income, fixed_expenses, variable_expenses, 
        savings_goal, buffer_spent, surplus, hp_percentage, details
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        income = VALUES(income),
        fixed_expenses = VALUES(fixed_expenses),
        variable_expenses = VALUES(variable_expenses),
        savings_goal = VALUES(savings_goal),
        buffer_spent = VALUES(buffer_spent),
        surplus = VALUES(surplus),
        hp_percentage = VALUES(hp_percentage),
        details = VALUES(details)
    `, [
      month, 
      FINANCE_SCOPE,
      summary.monthlyIncome, 
      summary.fixedExpenses, 
      summary.variableExpenses,
      summary.savingsGoal,
      bufferSpent,
      summary.currentBalance,
      summary.hpPercentage,
      JSON.stringify(summary)
    ]);
}


export async function logOvertime(date: string, hours: number, note: string) {
  await query('INSERT INTO overtime_logs (date, hours, note, scope) VALUES (?, ?, ?, ?)', [date, hours, note, FINANCE_SCOPE]);
}

export async function getOvertimeLogs(month?: string) {
    if (month) {
    return query<RowDataPacket[]>('SELECT * FROM overtime_logs WHERE scope = ? AND DATE_FORMAT(date, "%Y-%m") = ? ORDER BY date DESC', [FINANCE_SCOPE, month]);
    }
  return query<RowDataPacket[]>('SELECT * FROM overtime_logs WHERE scope = ? ORDER BY date DESC', [FINANCE_SCOPE]);
}

export async function updateSetting(key: string, value: string) {
  await query('INSERT INTO financial_settings (settingKey, settingValue, scope) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE settingValue = VALUES(settingValue)', [key, value, FINANCE_SCOPE]);
}
