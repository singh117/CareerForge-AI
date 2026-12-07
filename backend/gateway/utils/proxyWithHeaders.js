import proxy from "express-http-proxy"



export const proxyWithHeaders = (serviceUrl, mountPrefix = "") => {
  return proxy(
    serviceUrl,
    {
      limit: "10mb",
      timeout: 30000,
      proxyReqPathResolver: (req) => `${mountPrefix}${req.url}`,
      proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        if (srcReq.user) {
          proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
        }
        return proxyReqOpts

      },
      proxyErrorHandler: (err, res, next) => {
        console.error(`[gateway-proxy] ${err.code || err.message} -> ${serviceUrl}`);
        if (res.headersSent) return next(err);
        const status = err.code === "ECONNRESET" || err.code === "ETIMEDOUT" ? 504 : 502;
        return res.status(status).json({
          success: false,
          message: status === 504 ? "Upstream service timed out" : "Upstream service unavailable",
        });
      },
    }

  )
}