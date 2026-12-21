# API

The gateway's HTTP and WebSocket API, defined once with TypeBox in `src/`. `npm run generate` turns it into the
OpenAPI document, the firmware's C types, codecs and routes, and the operations table the web apps' client uses.

## Adding an endpoint

1. Add the schemas to `src/schemas` and the route to a file in `src/routes`. A route that takes a body or path
   parameters needs a 400 response. Every string the gateway receives needs a `maxLength` and every array a
   `maxItems`; generation stops and names the field when one is missing.
2. Run `npm run generate`. The new operation is now on `gateway`, with its parameters, body and response typed,
   and `generated/c/api_routes.h` declares the handler with typed arguments, such as
   `esp_err_t api_drive_train(httpd_req_t *req, const ApiTrainDrive *body)`, and a reply function for each
   success status, such as `api_drive_train_accepted(req, &status)`.
3. Write the handler in `firmware/main/api_<tag>.c`. It runs only after the body and parameters have been read
   and checked; a request that breaks a rule gets a 400 that names the field and the rule, such as
   `speed: must be at most 126`.
4. Where the gateway keeps its own structs, such as layout state in loconet-c's types, convert them in
   `firmware/components/gateway_api/api_map_*.c` so the compiler checks every field. Data that exists for the
   API uses the generated type itself: `TrainConfig` is `ApiTrainConfig` and `Status` is `ApiStatus`, so a new
   setting or status field needs C only where it is used.
5. Commit the changes in `generated/` with the source.

## Generated C

A named schema becomes `Api<Name>`. An unnamed object or enum is named after where it is used, such as
`ApiTrainStatusSchedule` for the `schedule` of `TrainStatus`. A string with a `maxLength` is a char array one
byte longer; a string without one is a `const char *` that must stay valid while it is encoded, so it can only be
sent. A union of string literals is an enum with a `_COUNT` and a `_names` table. An optional or nullable field
has a `bool has_<name>` before it, false when the field is missing or null. An array with a `maxItems` is held in
the struct, with a `size_t <name>_count` unless its length is fixed. An array without one can only be sent: it
is a list that encodes one item at a time from a `next` function, so a list of slots needs no storage. A record
of numbered booleans, such as the functions in a drive request, is an `ApiFlags` bit mask. A free-form object is
an `ApiJson` built while it is encoded. A union of objects with a `type` literal is a tagged union, such as
`ApiEvent`.

The `api_codec` component encodes and decodes the structs from field tables in `generated/c/api_types.c`, which
the `api_types` component builds; `main` builds `api_routes.c`. Decoding checks every bound the schema gives;
string lengths are counted in bytes. The C codec checks the patterns listed in
`packages/api-tools/src/utils/knownPatterns`, and generation stops on any other. A struct the gateway receives
gets an `api_<name>_default` constant when its schema gives defaults, and when every field has one, a lenient
decoder that keeps the default of a missing field. The train's saved settings are read leniently after
`firmware/components/train/train_saved_migrate.c` has brought an older shape up to date.

## Generated files

The files in `generated/` are never edited by hand. Each source file starts with a line saying so and the
SHA-256 of its inputs; `generated/api.sha256` and `generated/web.sha256` hold the same hashes for the API and the
web apps. The inputs are listed in `packages/generate/inputs/`.

Every firmware or host test build hashes the inputs again. When they match, it uses `generated/` as it is. When
they don't and npm is installed, it runs `npm run generate`; without npm it stops with
`API or UI sources changed: run npm run generate`. CI fails when `npm run generate` changes anything.
