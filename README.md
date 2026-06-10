---
title: ISMP 26-27 AI Dog Trainer
emoji: 🐶
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
---

# ISMP AI Dog Racer

A real-time multiplayer AI dog racing simulator built with Next.js, React Three Fiber, and Reinforcement Learning (Q-Learning).

## How to play
1. Players join the lobby.
2. The Admin starts the **Training Phase**.
3. Players train their dogs using a Sandbox environment to teach them how to navigate the maze.
4. Players submit their trained AI brains to the server.
5. The Admin starts the **Racing Phase**.
6. The dogs use their freshly trained brains to compete in the main arena!

## Running Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to join the game.
Visit `http://localhost:3000/admin` to access the Admin Dashboard.

## Deployment (Hugging Face Spaces)
This project is configured to run natively on Hugging Face Spaces using a custom Dockerfile. 

### Setting up the Admin Password
Make sure to go to your Hugging Face Space's **Settings > Variables and secrets** and add a new **Secret**:
- **Name**: `ADMIN_PASSWORD`
- **Value**: `your_secure_password`
