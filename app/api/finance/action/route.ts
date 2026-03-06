import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { 
  logSalary, 
  logVariableExpense, 
  updateSetting, 
  addFixedExpense, 
  removeFixedExpense, 
  getFixedExpenses,
  getVariableExpenses,
  getWorkSettings,
  updateWorkSetting,
  logOvertime,
  getOvertimeLogs,
  getSettings
} from '@/lib/finance';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  const isAdmin = (session?.user as any)?.role === 'admin';

  try {
    const body = await request.json();
    const { action, data } = body;

    // 只读操作允许非管理员
    const readOnlyActions = ['getFixedExpenses', 'getVariableExpenses', 'getWorkSettings', 'getOvertimeLogs', 'getSettings'];
    if (!isAdmin && !readOnlyActions.includes(action)) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    switch (action) {
      case 'logSalary':
        await logSalary(data.amount, data.month, data.leaveHours || 0);
        break;
      case 'logExpense':
        await logVariableExpense(data.name, data.amount, data.category, data.date);
        break;
      case 'updateSetting':
        await updateSetting(data.key, data.value);
        break;
      case 'addFixedExpense':
        await addFixedExpense(data.name, data.amount);
        break;
      case 'removeFixedExpense':
        await removeFixedExpense(data.id);
        break;
      case 'getFixedExpenses':
        const fixed = await getFixedExpenses();
        return NextResponse.json(fixed);
      case 'getVariableExpenses':
        const variable = await getVariableExpenses(data.month);
        return NextResponse.json(variable);
      case 'getWorkSettings':
        const wSettings = await getWorkSettings();
        return NextResponse.json(wSettings);
      case 'updateWorkSetting':
        await updateWorkSetting(data.key, data.value);
        break;
      case 'logOvertime':
        await logOvertime(data.date, data.hours, data.note);
        break;
      case 'getOvertimeLogs':
        const otLogs = await getOvertimeLogs(data.month);
        return NextResponse.json(otLogs);
      case 'getSettings':
        const settings = await getSettings();
        return NextResponse.json(settings);
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

