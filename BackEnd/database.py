from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base

# MySQL (docker-compose 서비스 기준)
USER = "root"
PASSWORD = "root"
HOST = "mysql"          # ❗ IP 아님, docker-compose 서비스 이름
PORT = "3306"
DB_NAME = "test_db2"

DB_URL = (
    f"mysql+pymysql://{USER}:{PASSWORD}"
    f"@{HOST}:{PORT}/{DB_NAME}"
    f"?charset=utf8mb4"
)

engine = create_engine(
    DB_URL,
    echo=False,
    pool_pre_ping=True,     # 연결 끊김 자동 복구
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()