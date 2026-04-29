# 📚 Smart Study Planner — Spring Boot + React

## Project Structure

```
smart-study-planner/
├── backend/                          ← Spring Boot
│   ├── pom.xml
│   └── src/main/java/com/studyplanner/
│       ├── SmartStudyPlannerApplication.java
│       ├── model/
│       │   ├── Subject.java          ← Entity + priority score formula
│       │   ├── Topic.java            ← Entity + weak area detection
│       │   └── StudySession.java     ← Entity (PENDING/COMPLETED/MISSED)
│       ├── dto/
│       │   ├── SubjectRequest.java
│       │   ├── SubjectResponse.java
│       │   ├── TopicResponse.java
│       │   ├── StudySessionResponse.java
│       │   ├── DailyPlanResponse.java
│       │   ├── ProgressUpdateRequest.java
│       │   └── AIRecommendationResponse.java
│       ├── repository/
│       │   ├── SubjectRepository.java
│       │   ├── TopicRepository.java
│       │   └── StudySessionRepository.java
│       ├── service/
│       │   ├── SubjectService.java   ← CRUD + topic progress
│       │   ├── AIService.java        ← Priority engine, weak areas, recommendations
│       │   └── PlannerService.java   ← Daily plan generation
│       ├── controller/
│       │   ├── SubjectController.java  ← /api/subjects
│       │   ├── PlannerController.java  ← /api/planner
│       │   └── AIController.java       ← /api/ai
│       └── config/
│           ├── CorsConfig.java
│           └── DataSeeder.java       ← Sample data on startup
│
└── frontend/                         ← React
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.js                    ← Router + Sidebar
        ├── App.css                   ← All shared styles
        ├── index.js
        ├── services/
        │   └── api.js                ← Axios calls to backend
        └── components/
            ├── Dashboard/
            │   └── Dashboard.js      ← Today's plan + stats + AI recs
            ├── Subjects/
            │   └── Subjects.js       ← Add/view/delete subjects & topics
            ├── Schedule/
            │   └── Schedule.js       ← Timeline view, mark done/missed
            ├── Progress/
            │   └── Progress.js       ← Progress bars, weak areas, edit progress
            └── AIInsights/
                └── AIInsights.js     ← Full AI analysis, priority ranking
```

---

## How to Run

### Step 1 — Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts at **http://localhost:8080**
H2 Console: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:studyplannerdb`)

### Step 2 — Run the Frontend

```bash
cd frontend
npm install
npm start
```

Frontend starts at **http://localhost:3000**

> The `"proxy": "http://localhost:8080"` in package.json forwards all `/api` calls to Spring Boot.

---

## REST API Endpoints

### Subjects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/subjects | Get all subjects (sorted by deadline) |
| GET    | /api/subjects/{id} | Get subject by ID |
| POST   | /api/subjects | Create subject + topics |
| PUT    | /api/subjects/{id}/progress?progressPercent=75 | Update progress % |
| PUT    | /api/subjects/topics/{topicId}/complete?score=80 | Mark topic done |
| DELETE | /api/subjects/{id} | Delete subject |

### Planner
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/planner/today | Get/generate today's plan |
| POST   | /api/planner/generate?date=2025-05-01 | Generate plan for a date |
| PUT    | /api/planner/sessions/{id}/status?status=COMPLETED | Update session status |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/ai/analysis | Full AI analysis |
| GET    | /api/ai/priority | Priority ranking of subjects |
| GET    | /api/ai/weak-areas | Topics with score < 50% |
| GET    | /api/ai/next | What to study next |
| GET    | /api/ai/recommendations | AI recommendation messages |
| POST   | /api/ai/reschedule-missed | Auto-reschedule missed sessions |

---

## AI Logic Explained

### 1. Priority Score Formula
```
score = (0.60 × urgency) + (0.25 × difficulty) + (0.15 × gap)

urgency    = 10 - (daysUntilDeadline / 3)   [max 10]
difficulty = EASY→3, MEDIUM→6, HARD→10
gap        = (100 - progressPercent) / 10
```

### 2. Weak Area Detection
Topics where `lastScore < 50%` are flagged as weak areas and **inserted first** in the next generated session for that subject.

### 3. "What to Study Next"
Walks the priority-ranked list → picks weak area topics first → then first incomplete topic → returns a human-readable suggestion.

### 4. Timetable Auto-Adjustment
When a session is marked **MISSED**, the system automatically reschedules it to the next day without disturbing other high-priority sessions.

---

## Switch to MySQL (Production)

Replace H2 dependency in `pom.xml` with:
```xml
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
</dependency>
```

Update `application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/studyplanner
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.jpa.hibernate.ddl-auto=update
```
