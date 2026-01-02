FROM python:3.12-slim

WORKDIR /app

# 의존성 설치
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

# 소스 복사 (컨테이너 안에 /app/BackEnd 로 들어가게)
COPY . /app/BackEnd

# BackEnd 패키지로 import 가능하게
ENV PYTHONPATH=/app

EXPOSE 8000
CMD ["uvicorn", "BackEnd.main:app", "--host", "0.0.0.0", "--port", "8000"]
