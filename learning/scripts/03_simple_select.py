from sqlalchemy import create_engine 

# 链接是  mysql+pymysql://用户名:密码@主机地址:端口/数据库名
DB_URL = 'mysql+pymysql://root:123456@localhost:3306/person_web'

engine = create_engine(DB_URL)

with engine.connection as conn:
    