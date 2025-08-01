CREATE TYPE "public"."provider" AS ENUM('spotify');--> statement-breakpoint
CREATE TABLE "account" (
	"userId" text NOT NULL,
	"type" text NOT NULL,
	"provider" text NOT NULL,
	"providerAccountId" text NOT NULL,
	"refresh_token" text,
	"access_token" text,
	"expires_at" integer,
	"token_type" text,
	"scope" text,
	"id_token" text,
	"session_state" text
);
--> statement-breakpoint
CREATE TABLE "authenticator" (
	"credentialID" text NOT NULL,
	"userId" text NOT NULL,
	"providerAccountId" text NOT NULL,
	"credentialPublicKey" text NOT NULL,
	"counter" integer NOT NULL,
	"credentialDeviceType" text NOT NULL,
	"credentialBackedUp" boolean NOT NULL,
	"transports" text,
	CONSTRAINT "authenticator_credentialID_unique" UNIQUE("credentialID")
);
--> statement-breakpoint
CREATE TABLE "constellation" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"provider" "provider" NOT NULL,
	"providerPlaylistId" text NOT NULL,
	CONSTRAINT "constellation_userId_provider_providerPlaylistId_unique" UNIQUE("userId","provider","providerPlaylistId")
);
--> statement-breakpoint
CREATE TABLE "edge" (
	"id" text PRIMARY KEY NOT NULL,
	"constellationId" text NOT NULL,
	"sourceId" text NOT NULL,
	"targetId" text NOT NULL,
	CONSTRAINT "edge_constellationId_sourceId_targetId_unique" UNIQUE("constellationId","sourceId","targetId")
);
--> statement-breakpoint
CREATE TABLE "session" (
	"sessionToken" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"expires" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "spotify_connections" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"accessToken" text NOT NULL,
	"refreshToken" text NOT NULL,
	"tokenType" text NOT NULL,
	"expires" bigint NOT NULL,
	"scope" text NOT NULL,
	CONSTRAINT "spotify_connections_userId_scope_unique" UNIQUE("userId","scope")
);
--> statement-breakpoint
CREATE TABLE "star" (
	"id" text PRIMARY KEY NOT NULL,
	"constellationId" text NOT NULL,
	"provider" "provider" NOT NULL,
	"providerTrackId" text NOT NULL,
	"providerOrder" integer NOT NULL,
	"providerTimestamp" timestamp NOT NULL,
	"isrc" text,
	"isLocal" boolean DEFAULT false NOT NULL,
	CONSTRAINT "star_constellationId_provider_providerTrackId_unique" UNIQUE("constellationId","provider","providerTrackId")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text,
	"email" text,
	"emailVerified" timestamp,
	"image" text,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verificationToken" (
	"identifier" text NOT NULL,
	"token" text NOT NULL,
	"expires" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "authenticator" ADD CONSTRAINT "authenticator_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "constellation" ADD CONSTRAINT "constellation_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edge" ADD CONSTRAINT "edge_constellationId_constellation_id_fk" FOREIGN KEY ("constellationId") REFERENCES "public"."constellation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edge" ADD CONSTRAINT "edge_sourceId_star_id_fk" FOREIGN KEY ("sourceId") REFERENCES "public"."star"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edge" ADD CONSTRAINT "edge_targetId_star_id_fk" FOREIGN KEY ("targetId") REFERENCES "public"."star"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spotify_connections" ADD CONSTRAINT "spotify_connections_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "star" ADD CONSTRAINT "star_constellationId_constellation_id_fk" FOREIGN KEY ("constellationId") REFERENCES "public"."constellation"("id") ON DELETE cascade ON UPDATE no action;