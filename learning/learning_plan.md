# Python & MySQL 实战学习计划 (基于当前项目结构)

虽然当前项目 (`personal-digital-garden`) 是使用 **TypeScript (Next.js)** 和 **MySQL** 构建的，但我们可以利用它完善的各个模块（财务、动漫、会员管理）作为需求文档和业务逻辑参考，来制定一个 **Python** 学习路径。

我将这个路径分为三个级别，共 50 个精选问题。请通过 **回答这些问题** 来逐步构建一个 Python 版本的后端系统。

**使用说明：**
1. 每天挑选 1 个问题进行思考和回答。
2. 复制问题问我，并附上你的答案（代码或思路）。
3. 我会进行纠正、点评，并提供 Python 最佳实践。

---

## 第一阶段：入门级 (语法基础与 SQL 查询)
**目标**：掌握 Python 基础语法以及如何用 SQL 与本项目定义的数据库交互。

### 1. Python 环境与数据库连接
1.  [x] **[Python]** 本项目使用 `mysql2` 库连接数据库（见 `lib/db.ts`）。在 Python 中，常用的 MySQL 连接库有哪些？请写出一个使用 `mysql-connector-python` 或 `pymysql` 连接到本地 MySQL 数据库的最小示例代码。 (完成时间: 2026-02-09 17:30)
2.  [x] **[Python]** `lib/db.ts` 中使用了 `export const pool = ...` 来创建连接池。请解释为什么需要数据库连接池？在 Python 中使用 `SQLAlchemy` 如何创建一个连接引擎（Engine）？ (完成时间: 2026-02-09 18:05)
3.  **[SQL]** 查看 `database/schema.sql` 中的 `anime` 表结构。请写一条 SQL 语句，查询所有状态为 `watching` 且评分（score）大于 8.0 的动漫。
4.  **[Python]** 假设你从数据库查询到了 `anime` 表的一行数据（返回为 Tuple）。请定义一个 Python `dataclass` 或 `dict` 结构，用来清晰地接收并存储这些数据（字段需包含 `id`, `title`, `score`, `status`）。
5.  **[Python/SQL]** 在 Python 中执行 SQL 查询时，为什么不能直接用字符串拼接（f-string）来构建 SQL 语句（例如 `f"SELECT * FROM users WHERE name = '{name}'"`）？应该如何正确传参？

### 2. 数据结构与逻辑转换
6.  **[Python]** 查看 `lib/finance.ts` 中的 `FinancialSummary` 接口（Interface）。请用 Python 的 `TypedDict` 或 Pydantic 模型（Model）重写这个数据结构定义。
7.  **[String]** 代码中有 `yearMonth.split('-').map(Number)` 这样的逻辑（解析 "2023-10"）。在 Python 中，如果有一个字符串 `"2023-10"`，如何解析出年份和月份的整数？
8.  **[List/Dict]** 假设有一个包含会员信息的列表（List of Dicts）：`memberships = [{'name': 'Netflix', 'price': 100}, {'name': 'Spotify', 'price': 15}]`。请写一段 Python 代码（列表推导式），计算所有会员的总价格。
9.  **[SQL]** 查看 `database/schema.sql` 中的 `memberships` 表。请写一条 SQL，计算当前所有会员的平均价格（`avg_price`）。
10. **[Python]** 此项目中使用了 JSON 字段存储 `tags`（如 `["isekai", "adventure"]`）。在 Python 中读取数据库后的 JSON 字符串（如 `'["a", "b"]'`），应使用哪个标准库函数将其转换为 Python 列表？

### 3. 函数与模块化
11. **[Python]** `lib/utils.ts` 中通过 `export function` 导出工具函数。在 Python 中，如何定义一个函数并让其可以被其他 `.py` 文件 `import`？请解释 `__init__.py` 的作用。
12. **[Python]** 写一个 Python 函数 `format_currency(amount, currency='CNY')`，如果没有传入 `currency`，默认使用 'CNY'。这对应 Python 的什么语法特性？
13. **[Python]** 解释 Python 中的 `*args` 和 `**kwargs` 是什么，并举例说明在封装数据库查询函数（类似 `query(sql, params)`）时如何使用它们。
14. **[JSON]** 查看 `anime` 表的 `tags` 字段。如果我想用 Python 脚本向表中插入一条数据，`tags` 字段（列表）在传给 SQL 之前需要做什么处理？
15. **[SQL]** 什么是 SQL 注入（SQL Injection）？本项目中 `query(sql, params)` 的写法是如何防止 SQL 注入的？Python 是均类似的吗？

---

## 第二阶段：进阶级 (业务逻辑与数据处理)
**目标**：能够用 Python 复刻 `lib/finance.ts` 等核心业务逻辑，并进行数据分析。

### 4. 财务模块复刻 (Ref: lib/finance.ts)
16. **[Logic]** `lib/finance.ts` 中有一个逻辑：`const daysInMonth = new Date(year, month, 0).getDate();`（获取某月有多少天）。请用 Python 的 `calendar` 模块或 `datetime` 模块实现相同功能。
17. **[Logic]** 财务报表中通过 `startDate` 和 `endDate` 筛选会员。在 Python 中，如何比较两个日期对象的大小？字符串日期（"2023-01-01"）能直接比较吗？
18. **[Data]** 假设你通过 SQL 获取了 `salary_logs` 表的所有数据（List of Tuples）。请使用 Python 的 `pandas` 库将其转换为 DataFrame，并按月份分组计算总收入。
19. **[Logic]** `lib/finance.ts` 中计算订阅费分摊：`Number(row.price) / (Number(row.durationMonths) || 1)`。请用 Python 实现这个逻辑，并处理除零错误（ZeroDivisionError），如果分母为0或None，则默认为1。
20. **[Python]** 使用 Python 的 `decimal.Decimal` 类来处理财务金额。为什么在涉及金钱计算时，不推荐使用 Python 的 `float` 类型？

### 5. 爬虫与自动化 (Ref: lib/anime-provider.ts)
21. **[Crawler]** 假设我们想用 Python 自动更新 `anime` 表的 `score`（评分）。请简述使用 `requests` 和 `BeautifulSoup` 抓取某动漫网站评分的基本步骤。
22. **[Script]** 编写一个 Python 脚本的大纲：读取 `anime` 表中 `coverUrl` 为空的记录，根据 `title` 去搜索图片 URL，并更新回数据库。
23. **[Exception]** 在网络请求中，可能会超时或失败。Python 中的 `try...except` 结构如何捕获特定的网络异常（如 `requests.exceptions.RequestException`）？
24. **[Async]** 如果要并发抓取 100 部动漫的信息，使用 Python 的 `threading`（多线程）和 `asyncio`（协程）有什么区别？对于 IO 密集型任务（网络请求），推荐哪种？
25. **[Cron]** 项目中可能有定时任务需求（如每月自动生成财务快照）。在 Linux 环境下如何用 Python 配合 `crontab` 实现？或者单纯用 Python 代码如何实现简单的定时（`schedule` 库）？

### 6. 数据迁移与脚本 (Ref: database/migrations/)
26. **[File]** 看到 `database/migrations` 目录下的 `.sql` 文件。请写一个 Python 脚本，自动读取该目录下所有以 `.sql` 结尾的文件，并按文件名排序，依次在数据库中执行它们。
27. **[Regex]** 使用 Python 的 `re` 模块（正则表达式），从文件名 `migrate_001_add_anime_dates.js` 中提取出版本号 `001`。
28. **[Context Manager]** 在 Python 数据库操作中，经常看到 `with connection.cursor() as cursor:` 的写法。请解释 Context Manager（上下文管理器）的作用，以及它如何帮助管理数据库连接的关闭？
29. **[CSV]** 假设需要导出 `shopping` 表的数据给朋友看。请写一段 Python 代码，使用 `csv` 模块将查询结果写入到一个 CSV 文件中。
30. **[Migration]** 如果要给现有的 `anime` 表增加一个 `rating` 字段，且要有默认值。请写出对应的 SQL 语句，并说明如何在 Python 脚本中检测该列是否已存在（避免重复添加报错）。

---

## 第三阶段：专家级 (架构、性能与面试高频)
**目标**：理解后端架构设计，对比 Node.js 与 Python 的差异，掌握高并发与安全知识。

### 7. 异步与并发原理
31. **[Async]** 本项目是 Node.js (Next.js)，它是基于事件循环（Event Loop）的。Python 的 `asyncio` 也是基于事件循环。请比较两者的异同（例如：Node 是单线程异步，Python 的 GIL 锁对多线程的影响）。
32. **[Performance]** 假如 `shopping` 表有 100 万行数据，`SELECT * FROM shopping WHERE name LIKE '%Coffee%'` 变慢了。作为后端专家，你会如何通过 SQL 层面（索引）优化？在 Python ORM 中如何定义索引？
33. **[Generator]** 当处理大量数据迁移（例如从旧表读取 1000 万行处理后写入新表）时，一次性 `fetchall()` 会撑爆内存。请解释 Python 的 `yield`（生成器）如何解决这个问题？写一个流式读取数据库的伪代码。
34. **[Connection]** `lib/db.ts` 中设置了 `connectionLimit: 5`。在高并发场景下（如 1000 QPS），如果 Python 应用的连接池耗尽，会发生什么？常见的处理策略有哪些（排队、拒绝、熔断）？
35. **[ORM vs RAW]** 本项目主要使用原生 SQL（Raw SQL）。Python 开发中常争论使用 ORM（如 Django ORM/SQLAlchemy）还是原生 SQL。请分析两者的优缺点，特别是在性能和开发效率方面。
36. **[Decorator]** Python 中的装饰器（Decorator）非常强大。请设计一个装饰器 `@transaction`，用于在函数执行出错时自动回滚数据库事务，执行成功时自动提交。

### 8. API 与鉴权 (Ref: next-auth & API routes)
37. **[Web Framework]** 项目用了 Next.js App Router。如果用 Python 构建同类的 RESTful API，你会选择 Django 还是 FastAPI？为什么？请简述 FastAPI 的 Pydantic 数据验证优势。
38. **[Auth]** 用户的密码存储（本项目用 `bcrypt`）。在 Python 中，如何使用 `bcrypt` 库对用户密码进行哈希加盐（Salted Hash）处理？为什么不能直接存明文密码？
39. **[JWT]** API 鉴权常使用 JWT（JSON Web Token）。请解释 JWT 的结构（Header/Payload/Signature），以及如何在 Python 中生成和验证一个 JWT？
40. **[Middleware]** 项目有 `middleware.ts` 用于拦截请求。在 Python Web 框架（如 Flask/FastApp）中，中间件（Middleware）是如何工作的？请举例说明如何用中间件记录每个请求的处理时间。

### 9. 数据一致性与系统设计
41. **[Transaction]** 在财务记录中，"扣减余额"和"增加支出记录"必须同时成功或同时失败。在 SQL 和 Python 代码中，如何通过事务（ACID）保证这一点？
42. **[Cache]** `lib/finance.ts` 中有 `ignoreCache` 参数。如果我们要引入 Redis 作为 Python 后端的缓存层，你会如何设计缓存键（Key）？缓存的一致性（Cache Invalidation）策略是什么？
43. **[Testing]** 如何为 Python 的数据库操作函数编写单元测试？请解释 `unittest.mock` 或 `pytest-mock` 如何 mock 掉数据库连接，避免测试时污染真实数据库。
44. **[本地部署优化]** 如果我们要将这个 Next.js 项目作为长期运行的本地工具，我们需要考虑数据库的自动备份。你建议如何通过脚本实现 MySQL 数据库的自动导出？脚本应该如何触发（如 Windows 任务计划程序）？
45. **[System]** 什么是 N+1 查询问题（N+1 Query Problem）？假设在 Python 代码中循环遍历 `anime` 列表并逐个查询其关联的 `cast` 信息，会产生什么后果？如何优化（Eager Loading / JOIN）？

### 10. 综合实战 challenge
46. **[Design]** 请用 Python 设计一个类 `FinanceManager`，它采用单例模式（Singleton Pattern），管理数据库连接池。
47. **[Refactor]** 观察 `lib/utils.ts` 中的工具函数。如果是 Python 项目，这些函数应该放在哪里？项目目录结构应该如何组织（MVC vs DDD）？
48. **[Security]** 解释 SQL 中 `PREPARE statement` 的工作原理。在 Python 的 `cursor.execute(sql, args)` 内部，它是如何利用预编译语句来提升安全性与性能的？
49. **[Log]** 项目中如果出错需要从日志排查。Python 的 `logging` 模块比 `print` 好在哪里？如何配置日志同时输出到控制台和 `error.log` 文件？
50. **[Final]** 如果让你把这个 Next.js 后端完全迁移到 Python，你会选择什么技术栈组合（Web框架+ORM+数据库驱动）？请给出一份简要的技术选型说明书。

---

**开始学习：** 请告诉我，你准备好开始第一题了吗？
