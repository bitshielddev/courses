# syntax=docker/dockerfile:1
# One image per profile:
#   docker build --platform linux/amd64 --build-arg PROFILE=lean-intro -f container/Dockerfile .
# Cloudflare Containers run linux/amd64 only.

# ---- nsjail, built from source: Debian does not package it.
FROM --platform=linux/amd64 debian:bookworm-slim AS nsjail
RUN apt-get update && apt-get install -y --no-install-recommends \
      autoconf bison flex gcc g++ git libprotobuf-dev libnl-route-3-dev libtool make pkg-config \
      protobuf-compiler ca-certificates \
 && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch 3.6 https://github.com/google/nsjail.git /nsjail \
 && make -C /nsjail -j"$(nproc)"

# ---- Lean, the profile's packages and its header snapshot.
FROM --platform=linux/amd64 debian:bookworm-slim AS lean
ARG PROFILE
ARG SNAPSHOT=1
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates git \
 && rm -rf /var/lib/apt/lists/*
COPY profiles/${PROFILE} /srv/profiles/${PROFILE}
WORKDIR /srv/profiles/${PROFILE}

# elan's installer does not download a toolchain by itself. Install the pinned one, then move it
# to a fixed path so that nothing depends on elan afterwards.
ENV ELAN_HOME=/opt/elan
RUN curl -sSfL https://elan.lean-lang.org/elan-init.sh -o /tmp/elan-init.sh \
 && sh /tmp/elan-init.sh -y --no-modify-path --default-toolchain none \
 && /opt/elan/bin/elan toolchain install "$(cat project/lean-toolchain)" \
 && mv /opt/elan/toolchains/* /opt/lean \
 && rm -rf /opt/elan /tmp/elan-init.sh
ENV PATH=/opt/lean/bin:$PATH

# A profile whose project requires packages downloads them prebuilt (Mathlib's cache). They arrive
# readable by root only. Opening them up in a later step would make Docker store them twice, which
# is 6 GB more to build with.
RUN if grep -q '^\[\[require\]\]' project/lakefile.toml; then \
      cd project && lake exe cache get && chmod -R a+rX .; \
    fi

# Where Lean finds the packages. Empty when there are none.
RUN ls -d "$PWD"/project/.lake/packages/*/.lake/build/lib/lean 2>/dev/null | paste -sd: - > lean-path.txt

# The state after the required first lines, saved with the profile's options. It writes
# header.snap and header.snap.deps, which name these absolute paths.
RUN if [ "$SNAPSHOT" = "1" ] && [ -f Header.lean ]; then \
      LEAN_PATH="$(cat lean-path.txt):/opt/lean/lib/lean" \
      lean $(cat options.txt) --incr-header-save="$PWD/header.snap" "$PWD/Header.lean"; \
    fi

# Checking a file needs none of these. The snapshot does not name them. Then whatever Lean, running
# as nobody, could not read yet is made readable. Not `chmod -R`: that touches every file, and
# Docker stores a second copy of each file a step touches.
RUN find project -name .git -prune -exec rm -rf {} + \
 && find project -type f \( -name '*.c' -o -name '*.ilean' \) -delete \
 && find /srv/profiles /opt/lean ! -type l \
      \( ! -perm -444 -o -type d ! -perm -111 -o -type f -perm /111 ! -perm -111 \) \
      -exec chmod a+rX {} +

# ---- The image that runs.
FROM --platform=linux/amd64 node:24-bookworm-slim
ARG PROFILE
RUN apt-get update && apt-get install -y --no-install-recommends libprotobuf32 libnl-route-3-200 \
 && rm -rf /var/lib/apt/lists/*
COPY --from=nsjail /nsjail/nsjail /usr/local/bin/nsjail
COPY --from=lean /opt/lean /opt/lean
COPY --from=lean /srv/profiles /srv/profiles
COPY container/server /srv/server
ENV PROFILE=${PROFILE} PORT=8080 NODE_ENV=production
EXPOSE 8080
CMD ["node", "/srv/server/main.mjs"]
