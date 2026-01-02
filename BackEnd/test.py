from BackEnd.database import SessionLocal
from BackEnd.models import User

def get_users():
    db = SessionLocal()
    try:
        # 10개만 select (limit 10)
        users = db.query(User).limit(10).all()
        return users
    finally:
        db.close()

# 4. 실행 및 결과 출력
def exec():
    users_data = get_users()
    for user in users_data:
        print(f"Name: {user.name}, Email: {user.gender}")