"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv = require("dotenv");
dotenv.config();
const DATABASE_URL = process.env.POSTGRES_URL || process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/authdb';
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: DATABASE_URL,
    synchronize: false,
    logging: false,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../migrations/*{.ts,.js,.sql}'],
});
exports.default = exports.AppDataSource;
//# sourceMappingURL=data-source.js.map