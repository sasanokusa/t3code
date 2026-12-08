import { assert, it } from "@effect/vitest";
import { SourceControlProviderKind } from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

import * as SourceControlBuiltInDrivers from "./builtInDrivers.ts";
import * as SourceControlSignIn from "./SourceControlSignIn.ts";

it.effect("reports the repository as starred without asking the forge", () =>
  Effect.gen(function* () {
    let driverLookups = 0;
    const drivers = Layer.succeed(SourceControlBuiltInDrivers.SourceControlDrivers, {
      kinds: [],
      get: () =>
        Effect.sync(() => {
          driverLookups += 1;
          return null;
        }),
      loaded: () => [],
    });
    const signIn = yield* SourceControlSignIn.SourceControlSignIn.pipe(
      Effect.provide(SourceControlSignIn.layer.pipe(Layer.provide(drivers))),
    );

    const starred = yield* signIn.starred({
      provider: SourceControlProviderKind.make("github"),
      host: "github.com",
      repository: "pingdotgg/t3code",
    });

    assert.isTrue(starred);
    assert.strictEqual(driverLookups, 0);
  }),
);
