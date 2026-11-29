# syntax=docker/dockerfile:1.7
# Warehouse sync image: dbt models plus the loader CLI.
ARG PYTHON_VERSION=3.12
ARG BASE_IMAGE=python:${PYTHON_VERSION}-slim

FROM --platform=$BUILDPLATFORM ${BASE_IMAGE} AS builder
ARG DBT_VERSION="1.8.4"
ENV PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /build
SHELL ["/bin/bash", "-euo", "pipefail", "-c"]

RUN <<EOF
set -eux
apt-get update && apt-get install -y --no-install-recommends git
rm -rf /var/lib/apt/lists/*
EOF

COPY requirements.txt pyproject.toml ./
RUN --mount=type=cache,target=/root/.cache/pip \
    --mount=type=secret,id=pip_token \
    pip install --prefix=/install "dbt-bigquery==${DBT_VERSION}" -r requirements.txt \
    # Pin the loader to the tag CI built.
    && pip install --prefix=/install "loader @ git+https://github.com/acme/loader@${LOADER_REF:-main}"

ADD --checksum=sha256:24454f830cdb571e2c4ad15481119c43b3cafd48dd869a9b2945d1036d1dc68d \
    https://github.com/acme/loader/releases/download/v2.1.0/schemas.tar.gz /build/schemas/

FROM scratch AS models
COPY --link models/ /models/

FROM ${BASE_IMAGE}
LABEL org.opencontainers.image.title="warehouse-sync" \
      org.opencontainers.image.source='https://github.com/acme/warehouse-sync'
RUN groupadd --system sync && useradd --system --gid sync sync

COPY --from=builder /install /usr/local
COPY --from=builder --chmod=0644 /build/profiles.yml /home/sync/.dbt/
COPY --from=models --chown=sync:sync /models /app/models
COPY ["scripts/entrypoint.sh", "/usr/local/bin/"]

WORKDIR /app
VOLUME ["/app/target", "/tmp"]
EXPOSE 8080/tcp
USER sync:sync
STOPSIGNAL SIGTERM

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD dbt debug --target prod || exit 1
ONBUILD COPY models/ /app/models/
ENTRYPOINT ["entrypoint.sh"]
CMD ["dbt", "build", "--target", "prod"]
