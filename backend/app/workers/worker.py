from redis import Redis
from rq import SimpleWorker
from rq.timeouts import TimerDeathPenalty

from app.core.config import get_settings


class WindowsSimpleWorker(SimpleWorker):
    """SimpleWorker with a Windows-compatible timeout mechanism.

    Windows lacks os.fork() (used by the default Worker) and SIGALRM
    (used by SimpleWorker's default timeout). TimerDeathPenalty uses a
    threading.Timer instead, which works on Windows.
    """

    death_penalty_class = TimerDeathPenalty


def main() -> None:
    redis = Redis.from_url(get_settings().redis_url)
    worker = WindowsSimpleWorker(["default"], connection=redis)
    worker.work(with_scheduler=False)


if __name__ == "__main__":
    main()