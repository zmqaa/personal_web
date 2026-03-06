""" 用户的原始实现 (2026-02-09)
from sqlalchemy import create_engine 
import time 

DB_URL = 'mysql+pymysql://root:123456@localhost:3306/personal_web'

engine = create_engine(DB_URL, pool_size=5, max_overflow=10)

print('连接池已创建')

with engine.connect() as conn:
    from sqlalchemy import text 
    result = conn.execute(text('select title from anime limit 2'))
    for row in result:
        print(f"查到了动漫 : {row.title}")
"""

# ==========================================
# AI 推荐的最佳实践实现 - 2026-02-09 18:05
# ==========================================
from sqlalchemy import create_engine, text
import time

# 1. 定义连接字符串
DB_URL = "mysql+pymysql://root:123456@localhost:3306/personal_web"

# 2. 创建引擎（会自动初始化连接池）
engine = create_engine(
    DB_URL, 
    pool_size=5,        # 基础常驻连接数
    max_overflow=10,    # 激增时允许额外开启的连接数
    pool_recycle=3600   # 连接回收时间
)

def query_example():
    
    # 3. 使用 with 语句从池中借出连接
    with engine.connect() as conn:
        result = conn.execute(text("SELECT title, score FROM anime LIMIT 3"))
        for row in result:
            print(f"[{time.strftime('%H:%M:%S')}] 动漫名: {row.title}, 评分: {row.score}")

if __name__ == "__main__":
    print("开始测试 SQLAlchemy 连接池查询...")
    query_example()


