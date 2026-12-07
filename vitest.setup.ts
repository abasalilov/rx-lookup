import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// RTL only cleans up by itself when Vitest globals are on; ours are off.
afterEach(cleanup);
