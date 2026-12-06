import os
from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ensure backend/ is importable
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Use isolated test DB and test directories before importing app
TEST_DB_PATH = BACKEND_DIR / "tests" / "test_qr_emergency.db"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH.as_posix()}"
os.environ["SECRET_KEY"] = "test-secret-key-at-least-32-characters-long"
os.environ["RATE_LIMIT_ENABLED"] = "false"

from app.config import get_settings  # noqa: E402

get_settings.cache_clear()
settings = get_settings()
settings.UPLOAD_DIR = BACKEND_DIR / "tests" / "test_uploads"
settings.GENERATED_QR_DIR = BACKEND_DIR / "tests" / "test_qr"
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.GENERATED_QR_DIR.mkdir(parents=True, exist_ok=True)

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.utils.rate_limiter import rate_limiter  # noqa: E402

engine = create_engine(
    f"sqlite:///{TEST_DB_PATH.as_posix()}",
    connect_args={"check_same_thread": False},
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    rate_limiter.reset()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
