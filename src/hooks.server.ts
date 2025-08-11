import { handle as handleAuthentication } from './auth';
import { sequence } from '@sveltejs/kit/hooks';
import type { Handle } from '@sveltejs/kit';
import { getSpotifyConnection } from '$lib/server/db/queries/spotify';
import { logger } from '$lib/server/stores/logger';
import { dev } from '$app/environment';

const LOGGER = logger.child({
	module: 'hooks'
});

export const handleDevtools: Handle = async ({ event, resolve }) => {
	if (!dev) {
		return await resolve(event);
	}

	if (event.url.pathname.startsWith('/.well-known/appspecific/com.chrome.devtools')) {
		return new Response(null, { status: 204 }); // Return empty response with 204 No Content
	}

	return await resolve(event);
};

export const handleLog: Handle = async ({ event, resolve }) => {
	LOGGER.info(`[${event.request.method}] ${event.url.pathname}`);
	const start = performance.now();
	const response = await resolve(event);
	const end = performance.now();

	let error = '';
	if (response.status >= 400) {
		const clone = response.clone();
		if (!response.bodyUsed) {
			try {
				error = await clone.text();
			} catch (err) {
				LOGGER.error('Failed to get response text: ', err);
			}
		}
	}

	LOGGER.info(
		`[${event.request.method}] ${event.url.pathname} - code: ${response.status}${
			error ? ` error: ${error}` : ''
		} (took ${(end - start).toFixed(2)}ms)`
	);
	return response;
};

export const handleAuthorization: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;

	const BLACKLIST = ['/api/constellations', '/api/spotify', '/api/auth'];
	if (BLACKLIST.some((path) => pathname.startsWith(path))) {
		return await resolve(event);
	}

	if (pathname === '/') {
		return await resolve(event);
	}

	const session = await event.locals.auth();
	const userId = session?.user?.id;

	if (!userId && pathname !== '/') {
		return Response.redirect(new URL('/', event.url), 302);
	}

	event.locals.userId = userId;

	return await resolve(event);
};

export const handleSpotifyAuthorization: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;

	const BLACKLIST = ['/api/spotify', '/api/constellations'];
	const WHITELIST = ['/api/spotify/auth'];

	if (
		!BLACKLIST.some((path) => pathname.startsWith(path)) ||
		WHITELIST.some((path) => pathname.startsWith(path))
	) {
		return await resolve(event);
	}

	const session = await event.locals.auth();
	const userId = session?.user?.id;
	if (!userId) {
		return new Response('Unauthorized', { status: 401 });
	}

	const spotify = await getSpotifyConnection(userId);
	if (!spotify) {
		return new Response('Spotify not connected', { status: 401 });
	}

	event.locals.spotify = spotify;
	event.locals.userId = userId;

	return await resolve(event);
};

export const handle: Handle = sequence(
	handleDevtools,
	handleLog,
	handleAuthentication,
	handleAuthorization,
	handleSpotifyAuthorization
);
