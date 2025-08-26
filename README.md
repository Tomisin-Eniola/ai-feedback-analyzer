# TAFA Backend

The backend service for **TAFA (AI Feedback Analyzer)**.  
Provides APIs to extract structured information from unstructured text using an AI model.  
Supports both **fixed schema** (predefined fields like customer feedback) and **custom schema** (user-defined fields).

---

## Features

- **AI-Powered Extraction** – Analyze raw text into structured JSON.
- **Fixed Schema** – Extract fields such as `customerName`, `productName`, `sentiment`, `summary`.
- **Custom Schema** – Define your own fields (e.g. `invoiceNumber`, `clientName`).
- **Persistence** – Store extracted entries in PostgreSQL.
- **API Endpoints** – Expose CRUD operations for managing feedback.

---

## Tech Stack

- **Framework:** NestJS  
- **Database:** PostgreSQL with TypeORM  
- **AI Service:** Cohere API  
- **Frontend:** React (separate repo)

---

## Setup
Clone the repository:

```bash
git clone <your-backend-repo-url>
cd tafa-backend
