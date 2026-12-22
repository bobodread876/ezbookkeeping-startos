FROM scratch
COPY notices/ /usr/share/licenses/ezbookkeeping/
ARG TARGETARCH
COPY .stage/common/ /
COPY --chmod=0555 .stage/${TARGETARCH}/ezbookkeeping /app/ezbookkeeping
COPY ezbookkeeping.ini /app/conf/ezbookkeeping.ini
WORKDIR /app
USER 1000:1000
EXPOSE 8080
ENTRYPOINT ["/app/ezbookkeeping", "--no-boot-log", "server", "run"]
