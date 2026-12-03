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
	"session_state" text,
	CONSTRAINT "account_provider_providerAccountId_pk" PRIMARY KEY("provider","providerAccountId")
);
--> statement-breakpoint
CREATE TABLE "dictionary_amendment_affected_games" (
	"amendment_id" integer NOT NULL,
	"game_date" varchar(10) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dictionary_amendments" (
	"id" serial PRIMARY KEY NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"reason" text NOT NULL,
	"words_to_add" json DEFAULT ('[]') NOT NULL,
	"words_to_remove" json DEFAULT ('[]') NOT NULL,
	"applied_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "games" (
	"date" varchar(10) PRIMARY KEY NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"letter_set" varchar(7) NOT NULL,
	"possible_words" json DEFAULT ('[]') NOT NULL,
	CONSTRAINT "games_letter_set_unique" UNIQUE("letter_set")
);
--> statement-breakpoint
CREATE TABLE "saved_games" (
	"user_id" text NOT NULL,
	"date" varchar(10) NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"found_words" json DEFAULT ('[]') NOT NULL,
	"solutions_revealed_at" timestamp,
	"amendments_dismissed_at" timestamp,
	CONSTRAINT "saved_games_user_id_date_unique" UNIQUE("user_id","date")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" text NOT NULL,
	"email_verified" timestamp,
	"image" text,
	"is_admin" boolean DEFAULT false NOT NULL,
	CONSTRAINT "users_name_unique" UNIQUE("name"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "word_votes" (
	"user_id" text NOT NULL,
	"word" varchar(64) NOT NULL,
	"vote" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "word_votes_user_id_word_unique" UNIQUE("user_id","word")
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dictionary_amendment_affected_games" ADD CONSTRAINT "dictionary_amendment_affected_games_amendment_id_dictionary_amendments_id_fk" FOREIGN KEY ("amendment_id") REFERENCES "public"."dictionary_amendments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dictionary_amendment_affected_games" ADD CONSTRAINT "dictionary_amendment_affected_games_game_date_games_date_fk" FOREIGN KEY ("game_date") REFERENCES "public"."games"("date") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_games" ADD CONSTRAINT "saved_games_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_games" ADD CONSTRAINT "saved_games_date_games_date_fk" FOREIGN KEY ("date") REFERENCES "public"."games"("date") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "word_votes" ADD CONSTRAINT "word_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;