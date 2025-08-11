import { SvelteKitAuth } from '@auth/sveltekit';
import Auth0 from '@auth/sveltekit/providers/auth0';

import { drizzleAdapter } from '$lib/server/db/schema';
import { getSpotifyConnection } from '$lib/server/db/queries/spotify';
import type { Session } from '$lib/shared/types';

export const { handle, signIn, signOut } = SvelteKitAuth({
	adapter: drizzleAdapter,
	providers: [Auth0({ authorization: { params: { prompt: 'login' } } })],
	trustHost: true,
	callbacks: {
		async session({ session, user }): Promise<Session> {
			const spotifyDb = await getSpotifyConnection(user.id);

			const spotify = spotifyDb
				? {
						webApi: spotifyDb.webApi
							? {
									expires: spotifyDb.webApi.expires_in + Date.now(),
									scopes: spotifyDb.webApi.scope
								}
							: null,
						playbackApi: spotifyDb.playbackApi
							? {
									accessToken: spotifyDb.playbackApi.access_token,
									expires: spotifyDb.playbackApi.expires_in + Date.now(),
									scopes: spotifyDb.playbackApi.scope
								}
							: null
					}
				: null;

			const updated: Session = {
				...session,
				user: {
					...session.user,
					id: user.id
				},
				spotify
			};

			return updated;
		}
	}
});
