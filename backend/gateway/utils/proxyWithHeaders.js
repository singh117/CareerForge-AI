import proxy from "express-http-proxy"



export const proxyWithHeaders = (serviceUrl, mountPrefix = "") => {
  return proxy(
    serviceUrl,
    {
      limit: "10mb",
      proxyReqPathResolver: (req) => `${mountPrefix}${req.url}`,
      proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        if (srcReq.user) {
          proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
        }
        return proxyReqOpts

      }
    }

  )
}