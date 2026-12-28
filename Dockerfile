FROM mcr.microsoft.com/playwright:v1.66.1-noble

ENV NODE_ENV=production \
    PORT=3891 \
    HOST=0.0.0.0

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN node --version && npm ci --omit=dev && npm cache clean --force

COPY index.js ./
COPY src ./src

USER pwuser

EXPOSE 3891

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://localhost:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "index.js"]
