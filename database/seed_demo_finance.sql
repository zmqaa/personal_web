-- 演示用财务假数据
-- 使用前请确保您已切换到 demo 数据库: USE personal_web_demo;

-- 1. 清空现有财务数据
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE salary_logs;
TRUNCATE TABLE fixed_expenses;
TRUNCATE TABLE expense_logs;
TRUNCATE TABLE financial_settings;
TRUNCATE TABLE work_settings;
TRUNCATE TABLE financial_snapshots;
TRUNCATE TABLE memberships;
SET FOREIGN_KEY_CHECKS = 1;

-- 2. 注入假工资 (普通的 5000)
INSERT INTO salary_logs (amount, month, receivedAt, leave_hours) 
VALUES (5000.00, DATE_FORMAT(CURRENT_DATE, '%Y-%m'), CURRENT_DATE, 0);

-- 3. 固定支出 (对应 5000 月薪的正常比例)
INSERT INTO fixed_expenses (name, amount, dayOfMonth, type) VALUES 
('合租房租(演示)', 1200.00, 5, 'monthly'),
('宽带/话费', 99.00, 1, 'monthly'),
('视频会员(分摊)', 15.00, 15, 'monthly'),
('基础餐饮预算', 1500.00, 10, 'monthly');

-- 4. 注入几笔最近的消费记录 (动漫相关，更克制一些)
INSERT INTO expense_logs (name, amount, category, date) VALUES 
('二手漫画一本', 25.00, '购物', DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY)),
('电影票 - 铃芽之旅', 39.90, '娱乐', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY)),
('深夜食堂(泡面)', 12.50, '餐饮', CURRENT_DATE),
('奶茶', 18.00, '餐饮', DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY));

-- 5. 服务订阅
INSERT INTO memberships (name, price, currency, startDate, durationMonths, endDate, notes) VALUES 
('Bilibili 大会员', 148.00, 'CNY', '2026-01-01', 12, '2027-01-01', '年卡'),
('iCloud 50GB', 6.00, 'CNY', '2026-01-01', 1, '2026-02-01', '基础版');

-- 6. 配置设定
INSERT INTO financial_settings (settingKey, settingValue) VALUES 
('hourly_wage', '30'),
('monthly_savings_goal', '1000'),
('estimated_daily_buffer', '30'),
('life_context', '平凡但充实的小生活 🍵');

INSERT INTO work_settings (settingKey, settingValue) VALUES 
('hours_per_day', '8'),
('work_days_per_week', '5'),
('overtime_pay_multiplier', '1.5');
