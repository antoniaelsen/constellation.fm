# constellaton.fm

## Development

### Option 1: Dev Container (Recommended)

Prerequisites:

- Docker

1. Open project in VS Code
2. Command Palette → "Dev Containers: Reopen in Container"
3. Container will automatically set up with PostgreSQL and install dependencies
4. Run `npm run dev` to start the development server

### Option 2: Docker Compose

Prerequisites:

- Docker and Docker Compose

```sh
docker-compose up postgres -d

npm i

npm run dev
```

### Option 3: Local Development

Prerequisites:

- `npm` (`nvm` recommended)
- PostgreSQL database running locally

```sh
npm i

npm run dev
```

### Storybook

```sh
npm i

npm run storybook
```

## Environment Setup

Copy `.env.template` to `.env` and configure your environment variables including PostgreSQL credentials.
