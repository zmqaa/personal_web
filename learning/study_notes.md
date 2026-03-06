# Python & MySQL 实战学习笔记

这里存放你已经掌握的知识点总结。每次当你彻底搞懂一个问题后，我会帮你把**标准答案**、**你的易错点**以及**代码示例**整理到这里。

---

## 目录
- [Q1: Python 数据库连接与基础操作](#q1-python-数据库连接与基础操作) (2026-02-09 17:30)
- [Q2: 数据库连接池原理与 SQLAlchemy 应用](#q2-数据库连接池原理与-sqlalchemy-应用) (2026-02-09 18:05)
- [暂无]

---

## 知识点详情

### Q1: Python 数据库连接与基础操作
**核心概念**: 
- **Driver(驱动)**: `pymysql` 是 Python 操作 MySQL 的底层驱动。
- **连接管理**: 数据库资源是有限的，必须显式通过 `.close()` 关闭连接，或者利用 Python 的 `with` 语句（上下文管理器）确保即使在代码报错的情况下也能自动回收资源。
- **作用域**: 在 Python 的 `with` 语句内部定义的变量，在语句结束后依然存活，这与函数作用域不同。

**最佳实践代码**:
```python
import pymysql

# 建立连接
conn = pymysql.connect(host='...', user='...', password='...', db='...')

try:
    # 使用 with 自动管理 cursor 的开启与关闭
    with conn.cursor() as cur:
        sql = "SELECT title, score FROM anime LIMIT 3"
        cur.execute(sql)
        result = cur.fetchall() # 结果是一个嵌套元组 ((title, score), ...)
finally:
    # 无论是否报错，最后必须关闭底层的 connection
    conn.close()
```

**我的误区/易错点**:
- 忘记关闭连接（会导致 MySQL 连接数溢出）。
- 混淆了 `with` 的作用：它自动关闭的是 `cursor`（游标），底层的 `connection`（连接）通常还是需要手动或者通过连接池管理的。

**项目实战对比**:
- **文件**: 参考项目中的 `lib/db.ts`。
- **区别**: 实战项目使用 `mysql2` 且启用了 **Connection Pool (连接池)** 模式，通过 `pool.execute` 异步处理请求。Python 脚本是同步连接，适合任务处理；Web 场景下 Python 则推荐使用 `SQLAlchemy` 或异步驱动。

---

### Q2: 数据库连接池原理与 SQLAlchemy 应用
**记录时间**: 2026-02-09 18:05

**核心概念**: 
- **连接池 (Connection Pool)**: 预先建立一定数量的数据库连接并保持活跃状态，避免频繁重复建立连接的开销，这在高并发 Web 场景下是必需的。
- **Engine (引擎)**: SQLAlchemy 中管理连接池的核心对象。

**最佳实践代码**:
```python
from sqlalchemy import create_engine, text

# 创建引擎（包含连接池管理）
engine = create_engine(
    "mysql+pymysql://root:123456@localhost:3306/personal_web",
    pool_size=5,        # 基础保持5个连接
    max_overflow=10     # 最多允许额外超出10个连接
)

# 使用连接
with engine.connect() as conn:
    result = conn.execute(text("SELECT title FROM anime LIMIT 1"))
    print(result.fetchone())
```

**我的误区/易错点**:
- 曾认为所有 Python 脚本都需要连接池，但实际上对于单次运行的长任务脚本（如 ETL），直接连接往往更简单高效。
- 连接池在 Web 服务器中是保护数据库、提升并发能力的关键。

**项目实战对比**:
- **文件**: [lib/db.ts](lib/db.ts#L10)
- **对比**: 
  - 本项目通过 `mysql2.createPool` 实现。
  - 你的工作脚本使用 `pymysql.connect()` 属于单次长连接，更侧重于**批量插入** (`executemany`) 的性能优化。
  - 在处理多线程或 Web 高频请求时，应切换到类似 `SQLAlchemy` 的池化模型。

---
