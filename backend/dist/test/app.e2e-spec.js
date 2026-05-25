"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const request = require("supertest");
const app_module_1 = require("../src/app.module");
const typeorm_1 = require("typeorm");
describe("App E2E", () => {
    let app;
    let authToken;
    let userId;
    let taskId;
    beforeAll(async () => {
        process.env.DB_PATH = ":memory:";
        const moduleFixture = await testing_1.Test.createTestingModule({
            imports: [app_module_1.AppModule],
        }).compile();
        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix("api");
        app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
        let dataSource = app.get(typeorm_1.DataSource);
        await dataSource.query("DELETE FROM tasks");
        await dataSource.query("DELETE FROM users");
    });
    afterAll(async () => {
        await app.close();
    });
    describe("Auth flow", () => {
        it("POST /api/users - should create a user", async () => {
            const res = await request(app.getHttpServer())
                .post("/api/users")
                .send({
                firstName: "Тест",
                lastName: "Тестов",
                patronymic: "Тестович",
                login: "testuser",
                password: "password123",
            })
                .expect(201);
            expect(res.body.login).toBe("testuser");
            expect(res.body).not.toHaveProperty("password");
            userId = res.body.id;
        });
        it("POST /api/auth/login - should login", async () => {
            const res = await request(app.getHttpServer())
                .post("/api/auth/login")
                .send({ login: "testuser", password: "password123" })
                .expect(201);
            expect(res.body.accessToken).toBeDefined();
            authToken = res.body.accessToken;
        });
        it("POST /api/auth/login - wrong password", async () => {
            await request(app.getHttpServer())
                .post("/api/auth/login")
                .send({ login: "testuser", password: "wrong" })
                .expect(401);
        });
        it("POST /api/auth/login - user not found", async () => {
            await request(app.getHttpServer())
                .post("/api/auth/login")
                .send({ login: "nonexistent", password: "test" })
                .expect(401);
        });
    });
    describe("Tasks flow", () => {
        it("GET /api/tasks - should require auth", async () => {
            await request(app.getHttpServer()).get("/api/tasks").expect(401);
        });
        it("POST /api/tasks - should create a task", async () => {
            const res = await request(app.getHttpServer())
                .post("/api/tasks")
                .set("Authorization", `Bearer ${authToken}`)
                .send({
                title: "E2E задача",
                description: "Описание",
                dueDate: "2025-12-31T00:00:00.000Z",
                priority: "high",
                assigneeId: userId,
            })
                .expect(201);
            expect(res.body.title).toBe("E2E задача");
            expect(res.body.priority).toBe("high");
            taskId = res.body.id;
        });
        it("GET /api/tasks - should return tasks", async () => {
            const res = await request(app.getHttpServer())
                .get("/api/tasks")
                .set("Authorization", `Bearer ${authToken}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });
        it("PUT /api/tasks/:id - should update task", async () => {
            const res = await request(app.getHttpServer())
                .put(`/api/tasks/${taskId}`)
                .set("Authorization", `Bearer ${authToken}`)
                .send({ status: "in_progress" })
                .expect(200);
            expect(res.body.status).toBe("in_progress");
        });
    });
});
//# sourceMappingURL=app.e2e-spec.js.map