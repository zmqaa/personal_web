import pymysql 

host = 'localhost'
port = 3306
user = 'root'
password = '123456'
db = 'personal_web'

sql = f'''
select title, score 
from anime
;
'''

conn = pymysql.connect(host=host, port=port, user=user, password=password, db=db)
# cur = conn.cursor()


# # 执行SQL
# cur.execute(sql)
# result = cur.fetchall()
# print(result)

# # 关闭链接
# cur.close()
# conn.close()
with conn.cursor() as cur:
    cur.execute(sql)
    result = cur.fetchall()
    print(result)

conn.close()
print('已关闭数据库连接')
print(result)
print('测试一下result还在不在')