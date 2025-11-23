interface Config {
    server: {
        env: string;
        port: number;
        host: string;
    };
    database: {
        uri: string;
        options: {
            retryWrites: boolean;
            w: string;
        };
    };
    security: {
        jwtSecret: string;
        sessionSecret: string;
        jwtExpiresIn: string;
        cookieMaxAge: number;
    };
    rateLimit: {
        windowMs: number;
        maxRequests: number;
    };
    upload: {
        maxFileSize: number;
        uploadDir: string;
        pdfDir: string;
    };
    company: {
        name: string;
        address: string;
        phone: string;
        email: string;
        gstin: string;
    };
    cors: {
        origin: string;
    };
    logging: {
        level: string;
    };
}
declare const config: Config;
export default config;
//# sourceMappingURL=config.d.ts.map