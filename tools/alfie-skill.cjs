#!/usr/bin/env node
let node_fs = require("node:fs");
let node_crypto = require("node:crypto");
let node_os = require("node:os");
let node_path = require("node:path");
let node_child_process = require("node:child_process");
let node_readline = require("node:readline");
// node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v) => typeof v === "number");
	return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
}
function joinValues(array, separator = "|") {
	return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
var Cached = class {
	constructor(getter) {
		this._getter = getter;
		this._value = void 0;
	}
	get value() {
		const getter = this._getter;
		if (getter !== void 0) {
			this._value = getter();
			this._getter = void 0;
		}
		return this._value;
	}
};
function cached(getter) {
	return new Cached(getter);
}
function nullish(input) {
	return input === null || input === void 0;
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
	const ratio = val / step;
	const roundedRatio = Math.round(ratio);
	const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
	if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
	return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
/**
* Whichever object a def's `shape` currently answers from: the one the caller passed until the first read, the frozen copy after it.
*
* Its keys and descriptors read without invoking anything, which is what lets a discriminated union check its discriminator, and the cycle walk read a shape, without resolving a getter that references the schema being constructed. A def that answers `shape` from an accessor of its own has none.
*/
function rawShape(def) {
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
	return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
	Object.defineProperty(target, key, {
		get() {
			const value = getter();
			assignProp(this, key, value);
			return value;
		},
		enumerable: true,
		configurable: true
	});
}
function putProp(target, key, value) {
	if (key in target) assignProp(target, key, value);
	else target[key] = value;
}
/**
* Copies `keys` of `source`'s shape onto `target`, each value passed through `wrap`.
*
* A key the source has resolved is copied through now, so the derived shape states it outright and nothing has to resolve it to learn what it holds. A key the source still defers stays deferred, and reads back through the source's own `shape`, so it resolves once and both shapes get that one schema.
*/
function mirrorShape(target, source, keys, wrap) {
	const raw = sourceShape(source);
	for (const key of keys) {
		const desc = Object.getOwnPropertyDescriptor(raw, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => {
			const value = source._zod.def.shape[key];
			return wrap ? wrap(value, key) : value;
		});
		else putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
	}
}
function mirrorProps(target, source) {
	for (const key of Reflect.ownKeys(source)) {
		const desc = Object.getOwnPropertyDescriptor(source, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => source[key]);
		else putProp(target, key, desc.value);
	}
}
function mergeDefs(...defs) {
	const mergedDescriptors = {};
	for (const def of defs) {
		const descriptors = Object.getOwnPropertyDescriptors(def);
		Object.assign(mergedDescriptors, descriptors);
	}
	return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
	return JSON.stringify(str);
}
function slugify$1(input) {
	return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__*/ cached(() => {
	if (globalConfig.jitless) return false;
	if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
	try {
		new Function("");
		return true;
	} catch (_) {
		return false;
	}
});
function isPlainObject(o) {
	if (isObject(o) === false) return false;
	const ctor = o.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
function shallowClone(o) {
	if (isPlainObject(o)) return { ...o };
	if (Array.isArray(o)) return [...o];
	if (o instanceof Map) return new Map(o);
	if (o instanceof Set) return new Set(o);
	return o;
}
var propertyKeyTypes = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k) => {
		return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
	});
}
var NUMBER_FORMAT_RANGES = /*@__PURE__*/ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
	const newShape = {};
	mirrorShape(newShape, schema, maskedKeys(schema, mask));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function maskedKeys(schema, mask) {
	const raw = sourceShape(schema);
	const keys = [];
	for (const key of Reflect.ownKeys(mask)) {
		if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) throw new Error(`Unrecognized key: "${String(key)}"`);
		if (mask[key]) keys.push(key);
	}
	return keys;
}
function omit(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
	const omitted = new Set(maskedKeys(schema, mask));
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function extend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) {
		const existingShape = sourceShape(schema);
		for (const key of Reflect.ownKeys(shape)) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
	mirrorProps(newShape, shape);
	return newShape;
}
function safeExtend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
	if (!b?._zod?.def) throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (a._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	const newShape = {};
	mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
	mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
	return clone(a, mergeDefs(a._zod.def, {
		shape: newShape,
		get catchall() {
			return b._zod.def.catchall;
		},
		checks: b._zod.def.checks ?? []
	}));
}
function partial(Class, schema, mask, name = "partial") {
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({
		type: "optional",
		innerType: value
	})));
	return clone(schema, mergeDefs(schema._zod.def, {
		shape: newShape,
		checks: []
	}));
}
function required(Class, schema, mask) {
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({
		type: "nonoptional",
		innerType: value
	}));
	return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a;
		(_a = iss).path ?? (_a.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
/** The leading size checks of `defChecks` that set an upper bound, each paired with it. */
function sizeCaps(defChecks) {
	const caps = [];
	for (const ch of defChecks ?? []) {
		const d = ch._zod.def;
		if (!/_(length|size)$|_equals$/.test(d.check)) break;
		const max = d.maximum ?? d.length ?? d.size;
		if (max >= 0) caps.push([max, ch]);
	}
	return caps;
}
function attachSchema(issues, start, inst) {
	var _a;
	for (let i = start; i < issues.length; i++) (_a = issues[i]).schema ?? (_a.schema = inst);
}
function finalizeIssue(iss, ctx, config) {
	var _a;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) {
		if (traits.has("$ZodCheck")) (_a = iss).schema ?? (_a.schema = iss.inst);
		else iss.schema = iss.inst;
	}
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
	const full = {};
	for (const k of Object.keys(iss)) {
		if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__") continue;
		full[k] = iss[k];
	}
	full.path ?? (full.path = []);
	full.message = message;
	if (ctx?.reportInput) full.input = iss.input;
	return full;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
	const units = str.length;
	if (!highSurrogate.test(str)) return units;
	let count = units;
	for (let i = 0; i < units - 1; i++) if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
		count--;
		i++;
	}
	return count;
}
function getLengthableOrigin(input) {
	if (Array.isArray(input)) return "array";
	if (typeof input === "string") return "string";
	return "unknown";
}
function parsedType(data) {
	const t = typeof data;
	switch (t) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
/**
* Installs a trait's members on its prototype. Each value builds that member for the instance on first read; the built value shadows the accessor as an own property, so a detached `const { parse } = schema` keeps working.
*
* Call this from a `proto` initializer, which runs once per prototype — never per instance.
*/
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
/** Shadows a prototype member with an own value, so a getter that builds from the instance runs once. */
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
/** Like {@link own}, for a member that was never an own data property and has to stay out of `Object.keys`. */
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
/** Adds members a table derives from the instance: each builds on first read and shadows as own data, and assignment shadows the same way, as when these were own properties. */
/* @__NO_SIDE_EFFECTS__ */
function derived(computes, table) {
	for (const key in computes) {
		const compute = computes[key];
		Object.defineProperty(table, key, {
			configurable: true,
			enumerable: true,
			get() {
				return own(this, key, compute(this));
			},
			set(value) {
				own(this, key, value);
			}
		});
	}
	return table;
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
/** Returns the prototype to install on, or `undefined` if this group is already installed on it. */
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
/**
* Installs a lazily-derived internal on the `_zod` prototype of `inst`'s
* constructor, computed from the internals object itself and cached there on
* first read. One accessor per constructor rather than one per instance.
*/
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
/**
* Installs `key` on `inst`'s prototype, computed by `make` on first read and cached there as an own
* data property. One accessor per constructor rather than one per instance, because an own accessor
* puts every instance after the first into v8 dictionary mode. The key doubles as the sentinel.
*/
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
/** Marks the thunk `_catch` synthesises for a constant catch value. `Function.length` cannot tell that thunk from a user callback — rest and defaulted parameters both report arity 0 — and a user callback reads `ctx.error`, whose issues only finalize correctly against the caller's per-parse error map. Provenance can say what arity cannot. A plain string key rather than `Symbol.for`, whose call at module scope no bundler can prove pure — the same shape that anchored `urlCanParse` into every build. */
var CONSTANT_CATCH = "~constantCatch";
/** Wraps a constant catch value in a thunk tagged with {@link CONSTANT_CATCH}. */
function constantCatch(value) {
	const fn = () => value;
	fn[CONSTANT_CATCH] = true;
	return fn;
}
// node_modules/zod/v4/core/core.js
var _a$1;
var _zodDesc = {
	value: void 0,
	enumerable: false
};
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
/* @__NO_SIDE_EFFECTS__ */
function $constructor(name, initializer, proto, params) {
	const zodProto = {};
	function Internals(def) {
		this.def = def;
		this.constr = _;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = zodProto;
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc);
			} finally {
				_zodDesc.value = void 0;
			}
		} else if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer(inst, def);
		if (initialized) {
			const own = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto = _.prototype;
		for (const k in proto) {
			if (!Object.prototype.hasOwnProperty.call(proto, k)) continue;
			if (!(k in inst)) inst[k] = proto[k].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_, "init", { value: init });
	Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_, "name", { value: name });
	return _;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}
// node_modules/zod/v4/core/errors.js
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
var _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
var _issuesDesc = {
	value: void 0,
	enumerable: false
};
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
var $ZodError = /* @__PURE__ */ $constructor("$ZodError", initializer$1);
/** Get-or-create `obj[key]` as an own data property. A path segment naming an inherited member
* ("toString", "constructor") would otherwise read through to the prototype, and assigning
* "__proto__" would hit the setter instead of creating a key. */
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) {
		if (key === "__proto__") Object.defineProperty(obj, key, {
			value: make(),
			writable: true,
			enumerable: true,
			configurable: true
		});
		else obj[key] = make();
	}
	return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error, mapper = (issue) => issue.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error, path = []) => {
		for (const issue of error.issues) if (issue.code === "invalid_union" && issue.errors.length) issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
		else if (issue.code === "invalid_key") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else if (issue.code === "invalid_element") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else {
			const fullpath = [...path, ...issue.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node = curr[el];
					if (terminal) node._errors.push(mapper(issue));
					curr = node;
					i++;
				}
			}
		}
	};
	processError(error);
	return fieldErrors;
}
// node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
	return {
		callee: params?.callee ?? callee,
		Err: params?.Err
	};
}
var _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e = new ((_params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, _params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
var _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e = new ((params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
function failure(Err, issues, ctx) {
	let error;
	return {
		success: false,
		get error() {
			if (!error) {
				error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
				issues = void 0;
				ctx = void 0;
			}
			return error;
		},
		set error(e) {
			error = e;
			issues = void 0;
			ctx = void 0;
		}
	};
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = ((schema, value, _ctx) => {
	const validator = schema._zod.bag.validator;
	if (validator !== void 0) {
		if (validator(value) !== COMPILE_INVALID) return true;
		if (validator.definite === true && _ctx === void 0) return false;
	}
	return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
	const ctx = _ctx ? {
		..._ctx,
		async: false,
		abortEarly: true
	} : {
		async: false,
		abortEarly: true
	};
	const fallbackRun = schema._zod.bag.fallbackRun;
	let result;
	if (fallbackRun) {
		ctx[COMPILE_FALLBACK] = true;
		result = fallbackRun({
			value,
			issues: []
		}, ctx);
	} else result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length === 0;
}
var validateAsync$1 = async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true,
		abortEarly: true
	} : {
		async: true,
		abortEarly: true
	};
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length === 0;
};
var _encode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return parse(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _decode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _encodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _decodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
	return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
	return _safeParseAsync(_Err)(schema, value, _ctx);
};
// node_modules/zod/v4/core/regexes.js
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
	return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
/** Returns a regex for validating an RFC 9562/4122 UUID.
*
* @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
var uuid = (version) => {
	if (!version) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
	return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
/** Practical email validation */
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji$1 = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
	return new RegExp(_emoji$1, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
/** Anchors a pattern source. The interpolation lives here rather than at the call site because
* esbuild will not drop a `@__PURE__` call whose own argument interpolates a variable, but it
* will drop `anchor(dateSource)`. Keeping it inline pinned `date` into every bundle. */
function anchor(source) {
	return new RegExp(`^${source}$`);
}
var date = /*@__PURE__*/ anchor(dateSource);
function timeSource(args) {
	const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
	return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function time(args) {
	return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
	const opts = ["Z"];
	if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
	const qualified = `${timeSource({
		precision: args.precision,
		seconds: true
	})}(?:${opts.join("|")})`;
	const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
	return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var integer = /^-?\d+$/;
var number$1 = /^-?\d+(?:\.\d+)?$/;
var boolean$1 = /^(?:true|false)$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;
// node_modules/zod/v4/core/checks.js
var $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
	var _a;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a = inst._zod).onattach ?? (_a.onattach = []);
});
/** Default `when` for length-based checks: run only on non-nullish values with a `length`. */
var _whenHasLength = (payload) => {
	const val = payload.value;
	return !nullish(val) && val.length !== void 0;
};
var numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
var $ZodCheckLessThan = /*@__PURE__*/ $constructor("$ZodCheckLessThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_big",
			maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckMultipleOf = /*@__PURE__*/ $constructor("$ZodCheckMultipleOf", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
		if (typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0) return;
		payload.issues.push({
			origin: typeof payload.value,
			code: "not_multiple_of",
			divisor: def.value,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckMaxLength = /*@__PURE__*/ $constructor("$ZodCheckMaxLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units > def.maximum ? codePointLength(input) : units) <= def.maximum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_big",
			maximum: def.maximum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckMinLength = /*@__PURE__*/ $constructor("$ZodCheckMinLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units) >= def.minimum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_small",
			minimum: def.minimum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckLengthEquals = /*@__PURE__*/ $constructor("$ZodCheckLengthEquals", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
		if (length === def.length) return;
		const origin = getLengthableOrigin(input);
		const tooBig = length > def.length;
		payload.issues.push({
			origin,
			...tooBig ? {
				code: "too_big",
				maximum: def.length
			} : {
				code: "too_small",
				minimum: def.length
			},
			inclusive: true,
			exact: true,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckStringFormat = /*@__PURE__*/ $constructor("$ZodCheckStringFormat", (inst, def) => {
	var _a, _b;
	$ZodCheck.init(inst, def);
	if (def.pattern) (_a = inst._zod).check ?? (_a.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: def.format,
			input: payload.value,
			...def.pattern ? { pattern: def.pattern.toString() } : {},
			inst,
			continue: !def.abort
		});
	});
	else (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /*@__PURE__*/ $constructor("$ZodCheckRegex", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: payload.value,
			pattern: def.pattern.toString(),
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckLowerCase = /*@__PURE__*/ $constructor("$ZodCheckLowerCase", (inst, def) => {
	def.pattern ?? (def.pattern = lowercase);
	$ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /*@__PURE__*/ $constructor("$ZodCheckUpperCase", (inst, def) => {
	def.pattern ?? (def.pattern = uppercase);
	$ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /*@__PURE__*/ $constructor("$ZodCheckIncludes", (inst, def) => {
	$ZodCheck.init(inst, def);
	const escapedRegex = escapeRegex(def.includes);
	def.pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
	inst._zod.check = (payload) => {
		if (payload.value.includes(def.includes, def.position)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: def.includes,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckStartsWith = /*@__PURE__*/ $constructor("$ZodCheckStartsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.startsWith(def.prefix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: def.prefix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckEndsWith = /*@__PURE__*/ $constructor("$ZodCheckEndsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.endsWith(def.suffix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: def.suffix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckOverwrite = /*@__PURE__*/ $constructor("$ZodCheckOverwrite", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		payload.value = def.tx(payload.value);
	};
});
// node_modules/zod/v4/core/doc.js
var Doc = class {
	constructor(args = [], closed = {}) {
		this.content = [];
		this.indent = 0;
		this.args = args;
		this.closed = closed;
	}
	indented(fn) {
		this.indent += 1;
		try {
			fn(this);
		} finally {
			this.indent -= 1;
		}
	}
	write(arg) {
		if (typeof arg === "function") {
			arg(this, { execution: "sync" });
			arg(this, { execution: "async" });
			return;
		}
		const lines = arg.split("\n").filter((x) => x);
		const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
		const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
		for (const line of dedented) this.content.push(line);
	}
	compile() {
		const F = Function;
		const content = this?.content ?? [``];
		return new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${content.join("\n")}\n};`)(...Object.values(this.closed));
	}
};
// node_modules/zod/v4/core/versions.js
var version = {
	major: 4,
	minor: 6,
	patch: 7
};
// node_modules/zod/v4/core/schemas.js
var $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
	var _a;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _ = ch._zod.check(payload);
				if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary) => {
					return handleCanaryResult(canary, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result) => runChecks(result, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
/** The Standard Schema surface for `inst`. Shared so wrappers can extend it without forcing it. */
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync(inst, value) {
	const ctx = { async: true };
	return toStandardResult(await inst._zod.run({
		value,
		issues: []
	}, ctx), ctx);
}
function standardProps(inst) {
	return {
		validate: (value) => {
			const ctx = { async: false };
			try {
				const r = inst._zod.run({
					value,
					issues: []
				}, ctx);
				if (!(r instanceof Promise)) return toStandardResult(r, ctx);
			} catch (_) {}
			return validateAsync(inst, value);
		},
		vendor: "zod",
		version: 1
	};
}
var $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = def.pattern ?? anyString;
	inst._zod.parse = (payload, _) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
var $ZodStringFormat = /*@__PURE__*/ $constructor("$ZodStringFormat", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	$ZodString.init(inst, def);
});
var $ZodGUID = /*@__PURE__*/ $constructor("$ZodGUID", (inst, def) => {
	def.pattern ?? (def.pattern = guid);
	$ZodStringFormat.init(inst, def);
});
var $ZodUUID = /*@__PURE__*/ $constructor("$ZodUUID", (inst, def) => {
	if (def.version) {
		const v = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[def.version];
		if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
		def.pattern ?? (def.pattern = uuid(v));
	} else def.pattern ?? (def.pattern = uuid());
	$ZodStringFormat.init(inst, def);
});
var $ZodEmail = /*@__PURE__*/ $constructor("$ZodEmail", (inst, def) => {
	def.pattern ?? (def.pattern = email);
	$ZodStringFormat.init(inst, def);
});
function canParseURL(input) {
	try {
		if (typeof URL !== "undefined" && typeof URL.canParse === "function") return URL.canParse(input);
		new URL(input);
		return true;
	} catch {
		return false;
	}
}
function validateURL(trimmed, def) {
	if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) return canParseURL(trimmed) || 2;
	return parseURLObject(trimmed, def);
}
/** Parses a URL while preserving the non-normalizing HTTP guard. */
function parseURLObject(trimmed, def) {
	if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) return 1;
	try {
		if (typeof URL !== "undefined") {
			const URLStatic = URL;
			if (typeof URLStatic.parse === "function") return URLStatic.parse(trimmed) ?? 2;
		}
		return new URL(trimmed);
	} catch {
		return 2;
	}
}
var asciiTabOrNewline = /[\t\n\r]/g;
/** The URL parser deletes every ASCII tab, LF and CR from its input before it parses, so `new URL("https://exa\nmple.com")` reports on `example.com`. Applying the same deletion to the returned value closes the half of that divergence which can move the host; the parser's other rewrite, stripping C0 controls at the edges, cannot. */
function stripTabAndNewline(value) {
	return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
	hostname.lastIndex = 0;
	return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
	protocol.lastIndex = 0;
	return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /*@__PURE__*/ $constructor("$ZodURL", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		try {
			const trimmed = payload.value.trim();
			const url = validateURL(trimmed, def);
			if (url === 1) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === 2) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === true) {
				payload.value = stripTabAndNewline(trimmed);
				return;
			}
			if (def.hostname && !urlHostnameOk(url, def.hostname)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: def.hostname.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			if (def.protocol && !urlProtocolOk(url, def.protocol)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: def.protocol.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
			return;
		} catch (_) {
			payload.issues.push({
				code: "invalid_format",
				format: "url",
				input: payload.value,
				inst,
				continue: !def.abort
			});
		}
	};
});
var $ZodEmoji = /*@__PURE__*/ $constructor("$ZodEmoji", (inst, def) => {
	def.pattern ?? (def.pattern = emoji());
	$ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /*@__PURE__*/ $constructor("$ZodNanoID", (inst, def) => {
	if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
	def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
	$ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
var $ZodCUID = /*@__PURE__*/ $constructor("$ZodCUID", (inst, def) => {
	def.pattern ?? (def.pattern = cuid);
	$ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /*@__PURE__*/ $constructor("$ZodCUID2", (inst, def) => {
	def.pattern ?? (def.pattern = cuid2);
	$ZodStringFormat.init(inst, def);
});
var $ZodULID = /*@__PURE__*/ $constructor("$ZodULID", (inst, def) => {
	def.pattern ?? (def.pattern = ulid);
	$ZodStringFormat.init(inst, def);
});
var $ZodXID = /*@__PURE__*/ $constructor("$ZodXID", (inst, def) => {
	def.pattern ?? (def.pattern = xid);
	$ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /*@__PURE__*/ $constructor("$ZodKSUID", (inst, def) => {
	def.pattern ?? (def.pattern = ksuid);
	$ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /*@__PURE__*/ $constructor("$ZodISODateTime", (inst, def) => {
	def.pattern ?? (def.pattern = datetime(def));
	$ZodStringFormat.init(inst, def);
});
var $ZodISODate = /*@__PURE__*/ $constructor("$ZodISODate", (inst, def) => {
	def.pattern ?? (def.pattern = date);
	$ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /*@__PURE__*/ $constructor("$ZodISOTime", (inst, def) => {
	def.pattern ?? (def.pattern = time(def));
	$ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /*@__PURE__*/ $constructor("$ZodISODuration", (inst, def) => {
	def.pattern ?? (def.pattern = duration);
	$ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /*@__PURE__*/ $constructor("$ZodIPv4", (inst, def) => {
	def.pattern ?? (def.pattern = ipv4);
	$ZodStringFormat.init(inst, def);
});
/** An IPv6 address is written with hex digits, colons and dots, and nothing else. The guard is what makes the check below an IPv6 check: `new URL("http://[...]")` parses an authority, not an address, so `@` and `\` re-delimit it and `"::@1\\"` validates against the host `0.0.0.1`. The URL parser also deletes ASCII tab, LF and CR rather than failing, which is how `"::1\n"` validated as `::1`. */
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
	if (!ipv6Alphabet.test(value)) return false;
	return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /*@__PURE__*/ $constructor("$ZodIPv6", (inst, def) => {
	def.pattern ?? (def.pattern = ipv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidIPv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCIDRv4 = /*@__PURE__*/ $constructor("$ZodCIDRv4", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv4);
	$ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
	const parts = value.split("/");
	if (parts.length !== 2) return false;
	const [address, prefix] = parts;
	if (!prefix) return false;
	const prefixNum = Number(prefix);
	if (`${prefixNum}` !== prefix) return false;
	if (prefixNum < 0 || prefixNum > 128) return false;
	return isValidIPv6(address);
}
var $ZodCIDRv6 = /*@__PURE__*/ $constructor("$ZodCIDRv6", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidCIDRv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64(data) {
	if (data === "") return true;
	if (/\s/.test(data)) return false;
	if (data.length % 4 !== 0) return false;
	try {
		atob(data);
		return true;
	} catch {
		return false;
	}
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /*@__PURE__*/ $constructor("$ZodBase64", (inst, def) => {
	def.pattern ?? (def.pattern = base64Charset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
	if (!base64urlCharset.test(data)) return false;
	const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
	return isValidBase64(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
}
var $ZodBase64URL = /*@__PURE__*/ $constructor("$ZodBase64URL", (inst, def) => {
	def.pattern ?? (def.pattern = base64urlCharset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64URL(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodE164 = /*@__PURE__*/ $constructor("$ZodE164", (inst, def) => {
	def.pattern ?? (def.pattern = e164);
	$ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
	try {
		const tokensParts = token.split(".");
		if (tokensParts.length !== 3) return false;
		const [header] = tokensParts;
		if (!header) return false;
		const parsedHeader = JSON.parse(atob(header));
		if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
		if (!parsedHeader.alg) return false;
		if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
		return true;
	} catch {
		return false;
	}
}
var $ZodJWT = /*@__PURE__*/ $constructor("$ZodJWT", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidJWT(payload.value, def.alg)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = number$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
var $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
var $ZodBoolean = /*@__PURE__*/ $constructor("$ZodBoolean", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = boolean$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Boolean(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "boolean") return payload;
		payload.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
var $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
var $ZodNever = /*@__PURE__*/ $constructor("$ZodNever", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _ctx) => {
		payload.issues.push({
			expected: "never",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
function capSize(inst, size) {
	const caps = sizeCaps(inst._zod.def.checks);
	if (!caps.length) return;
	const cap = Math.min(...caps.map((c) => c[0]));
	const parse = inst._zod.parse;
	inst._zod.parse = (payload, ctx) => {
		const n = size(payload.value);
		if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
			for (const [max, ch] of sizeCaps(inst._zod.def.checks)) if (n > max && ch._zod.def.when(payload)) {
				const start = payload.issues.length;
				ch._zod.check(payload);
				payload.issues[start].continue = false;
				attachSchema(payload.issues, start, inst);
				return payload;
			}
		}
		return parse(payload, ctx);
	};
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
var $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		const abortEarly = ctx?.abortEarly;
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result) => handleArrayResult(result, payload, i)));
			else {
				handleArrayResult(result, payload, i);
				if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
			}
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
	capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent || optin === "defaulted" && !isOptionalOut) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k of allKeys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	let seen = 0;
	for (const key in input) {
		if (abortEarly && payload.issues.length !== seen) {
			if (aborted(payload, seen)) break;
			seen = payload.issues.length;
		}
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t === "never") unrecognized.push(key);
			continue;
		}
		if (t === "never") {
			unrecognized.push(key);
			continue;
		}
		const r = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
		else handlePropertyResult(r, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
var $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	const sh = desc?.get ? desc.get.raw : def.shape ?? {};
	if (sh) {
		const get = () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			get.raw = newSh;
			return newSh;
		};
		get.raw = sh;
		Object.defineProperty(def, "shape", { get });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v of field.values) propValues[key].add(v);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$1 = isObject;
	const catchall = def.catchall;
	let value;
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		const abortEarly = ctx?.abortEarly;
		let seen = payload.issues.length;
		for (const key of value.allKeys) {
			if (abortEarly && payload.issues.length !== seen) {
				if (aborted(payload, seen)) break;
				seen = payload.issues.length;
			}
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
			else handlePropertyResult(r, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
	};
});
var $ZodObjectJIT = /*@__PURE__*/ $constructor("$ZodObjectJIT", (inst, def) => {
	$ZodObject.init(inst, def);
	const superParse = inst._zod.parse;
	const _normalized = cached(() => normalizeDef(def));
	const memo = globalConfig.memoizer;
	const generateFastpass = (shape) => {
		const normalized = _normalized.value;
		const syms = normalized.symbolKeys;
		const doc = new Doc(["payload", "ctx"], {
			shape,
			inst,
			memo,
			syms
		});
		const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
		const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		doc.write(`const input = payload.value;`);
		const ids = Object.create(null);
		let counter = 0;
		for (const key of normalized.allKeys) ids[key] = `key_${counter++}`;
		doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
		for (const key of normalized.allKeys) {
			if (key === "__proto__") continue;
			const id = ids[key];
			const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
			const isPresent = `${k} in input`;
			const schema = shape[key];
			const optin = schema?._zod?.optin;
			const isOptionalIn = optin !== void 0;
			const isOptionalOut = schema?._zod?.optout === "optional";
			doc.write(`const ${id} = ${parseStr(k)};`);
			if (isOptionalIn && isOptionalOut) {
				const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
				doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
			} else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
			else {
				doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
				if (optin === "defaulted") doc.write(`newResult[${k}] = ${id}.value;`);
				else doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
			}
		}
		doc.write(`payload.value = newResult;`);
		doc.write(`return payload;`);
		return doc.compile();
	};
	let fastpass;
	const isObject$2 = isObject;
	const jit = !globalConfig.jitless;
	const fastEnabled = jit && allowsEval.value;
	const catchall = def.catchall;
	let value;
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$2(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
			if (!fastpass) fastpass = generateFastpass(def.shape);
			payload = fastpass(payload, ctx);
			if (!catchall) return payload;
			return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
		}
		return superParse(payload, ctx);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r) => !aborted(r));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
var $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o) => o._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o) => o._zod.pattern)) {
			const patterns = zod.def.options.map((o) => o._zod.pattern);
			return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results) => {
			return handleUnionResults(results, payload, inst, ctx);
		});
	};
});
var $ZodIntersection = /*@__PURE__*/ $constructor("$ZodIntersection", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		const left = def.left._zod.run({
			value: input,
			issues: []
		}, ctx);
		const right = def.right._zod.run({
			value: input,
			issues: []
		}, ctx);
		if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left, right]) => {
			return handleIntersectionResults(payload, left, right);
		});
		return handleIntersectionResults(payload, left, right);
	};
});
function mergeValues(a, b) {
	if (a === b) return {
		valid: true,
		data: a
	};
	if (a instanceof Date && b instanceof Date && +a === +b) return {
		valid: true,
		data: a
	};
	if (isPlainObject(a) && isPlainObject(b)) {
		const bKeys = Object.keys(b);
		const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
		for (const key of sharedKeys) {
			if (key === "__proto__") continue;
			const sharedValue = mergeValues(a[key], b[key]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
			};
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	}
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return {
			valid: false,
			mergeErrorPath: []
		};
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const itemA = a[index];
			const itemB = b[index];
			const sharedValue = mergeValues(itemA, itemB);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
			};
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	}
	return {
		valid: false,
		mergeErrorPath: []
	};
}
function handleIntersectionResults(result, left, right) {
	const unrecKeys = /* @__PURE__ */ new Map();
	let unrecIssue;
	const keyIssues = /* @__PURE__ */ new Map();
	const collect = (iss, side) => {
		let keys;
		if (iss.code === "unrecognized_keys" && !iss.path?.length) {
			unrecIssue ?? (unrecIssue = iss);
			keys = iss.keys;
		} else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
			const k = String(iss.path[0]);
			if (!keyIssues.has(k)) keyIssues.set(k, iss);
			keys = [k];
		} else return false;
		for (const k of keys) {
			if (!unrecKeys.has(k)) unrecKeys.set(k, {});
			unrecKeys.get(k)[side] = true;
		}
		return true;
	};
	for (const iss of left.issues) if (!collect(iss, "l")) result.issues.push(iss);
	for (const iss of right.issues) if (!collect(iss, "r")) result.issues.push(iss);
	const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
	if (bothKeys.length) {
		const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
		if (aggregated.length) result.issues.push({
			...unrecIssue,
			keys: aggregated
		});
		for (const k of bothKeys) if (!aggregated.includes(k) && keyIssues.has(k)) result.issues.push(keyIssues.get(k));
	}
	const merged = mergeValues(left.value, right.value);
	if (!merged.valid) {
		if (aborted(result)) return result;
		throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
	}
	result.value = merged.data;
	return result;
}
var $ZodRecord = /*@__PURE__*/ $constructor("$ZodRecord", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isPlainObject(input)) {
			payload.issues.push({
				expected: "record",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		const proms = [];
		const values = def.keyType._zod.values;
		if (values && !def.partial) {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			const recordKeys = /* @__PURE__ */ new Set();
			for (const key of values) if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
				recordKeys.add(typeof key === "number" ? key.toString() : key);
				if (key === "__proto__") continue;
				const keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (keyResult.issues.length) {
					payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			let unrecognized;
			for (const key in input) if (!recordKeys.has(key)) {
				if (def.mode === "loose") {
					if (key === "__proto__") continue;
					payload.value[key] = input[key];
				} else {
					unrecognized = unrecognized ?? [];
					unrecognized.push(key);
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		} else {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			let unrecognized;
			for (const key of Reflect.ownKeys(input)) {
				if (key === "__proto__") continue;
				if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
				let keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (typeof key === "string" && number$1.test(key) && keyResult.issues.length) {
					const retryResult = def.keyType._zod.run({
						value: Number(key),
						issues: []
					}, ctx);
					if (retryResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
					if (retryResult.issues.length === 0) keyResult = retryResult;
				}
				if (keyResult.issues.length) {
					if (def.mode === "loose") payload.value[key] = input[key];
					else if (values) {
						unrecognized = unrecognized ?? [];
						unrecognized.push(key);
					} else payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
var $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	defineLazyInternal(inst, "pattern", (zod) => {
		const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
		return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
var $ZodLiteral = /*@__PURE__*/ $constructor("$ZodLiteral", (inst, def) => {
	$ZodType.init(inst, def);
	const values = new Set(def.values);
	inst._zod.values = values;
	defineLazyInternal(inst, "pattern", (zod) => {
		const vals = zod.def.values;
		return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (values.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values: def.values,
			input,
			inst
		});
		return payload;
	};
});
var $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer?.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
var $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result) => handleOptionalResult(payload, result));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodExactOptional = /*@__PURE__*/ $constructor("$ZodExactOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
	inst._zod.parse = (payload, ctx) => {
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodNullable = /*@__PURE__*/ $constructor("$ZodNullable", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
	});
	defineLazyInternal(inst, "values", (zod) => {
		return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === null) return payload;
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodDefault = /*@__PURE__*/ $constructor("$ZodDefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) {
			payload.value = def.defaultValue;
			/**
			* $ZodDefault returns the default value immediately in forward direction.
			* It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
			return payload;
		}
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleDefaultResult(result, def));
		return handleDefaultResult(result, def);
	};
});
function handleDefaultResult(payload, def) {
	if (payload.value === void 0) payload.value = def.defaultValue;
	return payload;
}
var $ZodPrefault = /*@__PURE__*/ $constructor("$ZodPrefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) payload.value = def.defaultValue;
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodNonOptional = /*@__PURE__*/ $constructor("$ZodNonOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => {
		const v = zod.def.innerType._zod.values;
		return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleNonOptionalResult(result, inst));
		return handleNonOptionalResult(result, inst);
	};
});
function handleNonOptionalResult(payload, inst) {
	if (!payload.issues.length && payload.value === void 0) payload.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: payload.value,
		inst
	});
	return payload;
}
function handleCatchResult(payload, result, def, ctx) {
	if (!result.issues.length) {
		payload.value = result.value;
		if (result.memo) payload.memo = true;
		return payload;
	}
	payload.value = def.catchValue({
		...result,
		value: payload.value,
		error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
		input: payload.value
	});
	return payload;
}
var $ZodCatch = /*@__PURE__*/ $constructor("$ZodCatch", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run({
			value: payload.value,
			issues: []
		}, ctx);
		if (result instanceof Promise) return result.then((result) => handleCatchResult(payload, result, def, ctx));
		return handleCatchResult(payload, result, def, ctx);
	};
});
var $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right) => handlePipeResult(right, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left) => handlePipeResult(left, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
var $ZodReadonly = /*@__PURE__*/ $constructor("$ZodReadonly", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then(handleReadonlyResult);
		return handleReadonlyResult(result);
	};
});
function handleReadonlyResult(payload) {
	if (!payload.memo) payload.value = Object.freeze(payload.value);
	return payload;
}
var $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r = def.fn(input);
		if (r instanceof Promise) return r.then((r) => handleRefineResult(r, payload, input, inst));
		handleRefineResult(r, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}
// node_modules/zod/v4/core/memoizer.js
var $ZodCyclicError = class extends Error {
	constructor() {
		super(`Cannot parse a reference cycle that closes through a transform`);
		this.name = "ZodCyclicError";
	}
};
/** Keyed off the context object every schema in one parse call already shares. */
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
	return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
	return issues.map((iss) => iss.path ? {
		...iss,
		path: iss.path.slice()
	} : { ...iss });
}
var recursive = /*@__PURE__*/ new WeakMap();
/** What the walk established, in order of certainty: ordered so the strongest answer among children wins. */
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
/** Whether this schema's subtree contains a cycle, so one parse can re-enter it. */
function isRecursive(inst, stack, resolve) {
	const cached = recursive.get(inst);
	if (cached !== void 0) return cached ? PROVEN : NONE;
	if (stack.has(inst)) return PROVEN;
	stack.add(inst);
	let result = NONE;
	const check = (child) => {
		if (result !== PROVEN && child?._zod) {
			const answer = isRecursive(child, stack, resolve);
			if (answer > result) result = answer;
		}
	};
	const shape = (sh, spread) => {
		let answer = NONE;
		for (const key of Reflect.ownKeys(sh)) {
			const desc = Object.getOwnPropertyDescriptor(sh, key);
			if (spread && !desc.enumerable) continue;
			const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
			if (child > answer) answer = child;
		}
		return answer;
	};
	const merge = (answer) => {
		if (answer > result) result = answer;
	};
	const def = inst._zod.def;
	switch (def.type) {
		case "object": {
			const raw = rawShape(def);
			merge(raw ? shape(raw, true) : ASSUMED);
			check(def.catchall);
			break;
		}
		case "array":
			check(def.element);
			break;
		case "tuple":
			for (const el of def.items) check(el);
			check(def.rest);
			break;
		case "record":
		case "map":
			check(def.keyType);
			check(def.valueType);
			break;
		case "set":
			check(def.valueType);
			break;
		case "union":
			for (const el of def.options) check(el);
			break;
		case "intersection":
			check(def.left);
			check(def.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			check(def.innerType);
			break;
		case "pipe":
			check(def.in);
			check(def.out);
			break;
		case "function":
			check(def.input);
			check(def.output);
			break;
		case "lazy": {
			const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : void 0);
			merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (const key in def) {
			const desc = Object.getOwnPropertyDescriptor(def, key);
			if (!desc || desc.get) continue;
			const value = desc.value;
			if (!value || typeof value !== "object") continue;
			if (value._zod) check(value);
			else if (Array.isArray(value)) for (const el of value) check(el);
		}
	}
	stack.delete(inst);
	return settle(inst, result);
}
/** An assumed answer must not outlive the resolution that settles it, so only a certain one is cached. */
function settle(inst, answer) {
	if (answer !== ASSUMED) recursive.set(inst, answer === PROVEN);
	return answer;
}
function bucketFor(state, inst) {
	let bucket = state.buckets.get(inst);
	if (!bucket) {
		bucket = /* @__PURE__ */ new WeakMap();
		state.buckets.set(inst, bucket);
	}
	return bucket;
}
var handoff;
var open = [];
var memo = {
	alloc(_inst, payload, empty) {
		const bucket = handoff;
		if (!bucket) return empty;
		handoff = void 0;
		const entry = {
			value: empty,
			issues: null
		};
		bucket.set(payload.value, entry);
		open.push(entry);
		return empty;
	},
	guard(inst) {
		var _a;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
				return base(payload, ctx);
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	},
	attach(inst) {
		var _a;
		let isRecursiveInst;
		let rechecked = false;
		let lastCtx;
		let lastBucket;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (isRecursiveInst === void 0) {
					const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
					if (walked === NONE) {
						inst._zod.parse = base;
						if (inst._zod.run === wrapped) inst._zod.run = base;
						return base(payload, ctx);
					}
					if (walked === PROVEN || rechecked) isRecursiveInst = true;
					else rechecked = true;
				}
				const input = payload.value;
				if (!isRef(input)) return base(payload, ctx);
				let state = ctx[STATE];
				if (!state) {
					state = {
						buckets: /* @__PURE__ */ new WeakMap(),
						backEdges: void 0
					};
					ctx[STATE] = state;
				}
				let bucket;
				if (lastCtx === ctx) bucket = lastBucket;
				else {
					bucket = bucketFor(state, inst);
					lastCtx = ctx;
					lastBucket = bucket;
				}
				const hit = bucket.get(input);
				if (hit) {
					payload.value = hit.value;
					if (hit.issues) {
						if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
					} else {
						payload.memo = true;
						state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
						state.backEdges.add(hit.value);
					}
					return payload;
				}
				handoff = bucket;
				const depth = open.length;
				const result = base(payload, ctx);
				handoff = void 0;
				const entry = open.length > depth ? open.pop() : void 0;
				if (result instanceof Promise) return result.then((r) => {
					if (entry) entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
					return r;
				});
				if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
				return result;
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	}
};
/** The memoizer that gives containers cycle support. `zod` installs it by default; `zod/mini` opts in with `config({ memoizer: memoizer() })`. */
function memoizer() {
	return memo;
}
/** Whether this value is a node a back-edge resolved to before it finished. */
function isBackEdge(ctx, value) {
	const backEdges = ctx[STATE]?.backEdges;
	return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}
// node_modules/zod/v4/locales/en.js
var error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue) => {
		switch (issue.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue.expected)}, received ${getTypeName(parsedType(issue.input), issue.input)}`;
			case "invalid_value":
				if (issue.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
			case "too_big": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue.origin}`;
			case "invalid_union":
				if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) return `Invalid discriminator value. Expected ${issue.options.map((o) => `'${o}'`).join(" | ")}`;
				if (issue.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}
// node_modules/zod/v4/core/registries.js
var _a;
var $ZodRegistry = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
	}
	add(schema, ..._meta) {
		const meta = _meta[0];
		this._map.set(schema, meta);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.set(meta.id, schema);
		return this;
	}
	clear() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
		return this;
	}
	remove(schema) {
		const meta = this._map.get(schema);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.delete(meta.id);
		this._map.delete(schema);
		return this;
	}
	get(schema) {
		const p = schema._zod.parent;
		if (p) {
			const pm = { ...this.get(p) ?? {} };
			delete pm.id;
			const f = {
				...pm,
				...this._map.get(schema)
			};
			return Object.keys(f).length ? f : void 0;
		}
		return this._map.get(schema);
	}
	has(schema) {
		return this._map.has(schema);
	}
};
function registry() {
	return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
	if (def.checks) def.checks = [...def.checks];
	return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
	return new Class(snapshotChecks({
		type: "string",
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
	return new Class({
		type: "string",
		format: "email",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
	return new Class({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v4",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v6",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v7",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
	return new Class({
		type: "string",
		format: "url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _emoji(Class, params) {
	return new Class({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
	return new Class({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link _cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
	return new Class({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
	return new Class({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
	return new Class({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
	return new Class({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
	return new Class({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
	return new Class({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
	return new Class({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
	return new Class({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
	return new Class({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
	return new Class({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
	return new Class({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
	return new Class({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: false,
		local: false,
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
	return new Class({
		type: "string",
		format: "date",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
	return new Class({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
	return new Class({
		type: "string",
		format: "duration",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		checks: [],
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
	return new Class({
		type: "boolean",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
	return new Class({
		type: "never",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
	return new $ZodCheckMultipleOf({
		check: "multiple_of",
		...normalizeParams(params),
		value
	});
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
	return new $ZodCheckMaxLength({
		check: "max_length",
		...normalizeParams(params),
		maximum
	});
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
	return new $ZodCheckMinLength({
		check: "min_length",
		...normalizeParams(params),
		minimum
	});
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
	return new $ZodCheckLengthEquals({
		check: "length_equals",
		...normalizeParams(params),
		length
	});
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
	return new $ZodCheckRegex({
		check: "string_format",
		format: "regex",
		...normalizeParams(params),
		pattern
	});
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
	return new $ZodCheckLowerCase({
		check: "string_format",
		format: "lowercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
	return new $ZodCheckUpperCase({
		check: "string_format",
		format: "uppercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
	return new $ZodCheckIncludes({
		check: "string_format",
		format: "includes",
		...normalizeParams(params),
		includes
	});
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
	return new $ZodCheckStartsWith({
		check: "string_format",
		format: "starts_with",
		...normalizeParams(params),
		prefix
	});
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
	return new $ZodCheckEndsWith({
		check: "string_format",
		format: "ends_with",
		...normalizeParams(params),
		suffix
	});
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
	return new $ZodCheckOverwrite({
		check: "overwrite",
		tx
	});
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
	return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
	return /* @__PURE__ */ _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
	return /* @__PURE__ */ _overwrite((input) => slugify$1(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
	return new Class({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...normalizeParams(_params)
	});
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
	const ch = /* @__PURE__ */ _check((payload) => {
		payload.addIssue = (issue$2) => {
			if (typeof issue$2 === "string") payload.issues.push(issue(issue$2, payload.value, ch._zod.def));
			else {
				const _issue = issue$2;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = ch);
				_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
				payload.issues.push(issue(_issue));
			}
		};
		return fn(payload.value, payload);
	}, params);
	return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
	const ch = new $ZodCheck({
		check: "custom",
		...normalizeParams(params)
	});
	ch._zod.check = fn;
	return ch;
}
// node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
	for (const source of sources) for (const key of Reflect.ownKeys(source)) if (Object.prototype.propertyIsEnumerable.call(source, key)) assignProp(target, key, source[key]);
	return target;
}
function initializeContext(params) {
	let target = params?.target ?? "draft-2020-12";
	if (target === "draft-4") target = "draft-04";
	if (target === "draft-7") target = "draft-07";
	return {
		processors: params.processors ?? {},
		metadataRegistry: params?.metadata ?? globalRegistry,
		target,
		unrepresentable: params?.unrepresentable ?? "throw",
		override: params?.override ?? (() => {}),
		io: params?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: params?.cycles ?? "ref",
		reused: params?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: params?.external ?? void 0
	};
}
/**
* Applies the `unrepresentable` setting at a site that has no JSON Schema equivalent. Throws
* `message` unless the setting (or the handler's return value) says otherwise. Returns `true` if a
* custom JSON Schema was written into `json`, in which case the caller must not write its own.
*/
function handleUnrepresentable(schema, ctx, json, params, message) {
	const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({
		zodSchema: schema,
		path: params.path,
		message
	}) : ctx.unrepresentable;
	if (result === "any") return false;
	if (result === void 0 || result === "throw") throw new Error(message);
	Object.assign(json, result);
	return true;
}
function processSchema(schema, ctx, _params = {
	path: [],
	schemaPath: []
}) {
	var _a;
	const def = schema._zod.def;
	const seen = ctx.seen.get(schema);
	if (seen) {
		seen.count++;
		if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
		return seen.schema;
	}
	const result = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: _params.path
	};
	ctx.seen.set(schema, result);
	ctx.sharedDefsExtractedFor = void 0;
	ctx.sharedEmitDoneFor = void 0;
	const overrideSchema = schema._zod.toJSONSchema?.();
	if (overrideSchema) result.schema = overrideSchema;
	else {
		const params = {
			..._params,
			schemaPath: [..._params.schemaPath, schema],
			path: _params.path
		};
		if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
		else {
			const _json = result.schema;
			const processor = ctx.processors[def.type];
			if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
			processor(schema, ctx, _json, params);
		}
		const parent = schema._zod.parent;
		if (parent) {
			if (!result.ref) result.ref = parent;
			processSchema(parent, ctx, params);
			ctx.seen.get(parent).isParent = true;
		}
	}
	const meta = ctx.metadataRegistry.get(schema);
	if (meta) assignProps(result.schema, meta);
	if (ctx.io === "input" && isTransforming(schema)) {
		delete result.schema.examples;
		delete result.schema.default;
	}
	if (ctx.io === "input" && "_prefault" in result.schema) (_a = result.schema).default ?? (_a.default = result.schema._prefault);
	delete result.schema._prefault;
	return ctx.seen.get(schema).schema;
}
function encodeJSONPointerSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
	const idToSchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.entries()) {
		const id = ctx.metadataRegistry.get(entry[0])?.id;
		if (id) {
			const existing = idToSchema.get(id);
			if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			idToSchema.set(id, entry[0]);
		}
	}
	const makeURI = (entry) => {
		const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
		if (ctx.external) {
			const externalId = ctx.external.registry.get(entry[0])?.id;
			const uriGenerator = ctx.external.uri ?? ((id) => id);
			if (externalId) return { ref: uriGenerator(externalId) };
			const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
			entry[1].defId = id;
			return {
				defId: id,
				ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}`
			};
		}
		const uriPrefix = `#`;
		const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
		if (entry[1] === root && !entry[1].schema.id) return { ref: uriPrefix };
		const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
		return {
			defId,
			ref: defUriPrefix + encodeJSONPointerSegment(defId)
		};
	};
	const extractToDef = (entry) => {
		if (entry[1].schema.$ref) return;
		const seen = entry[1];
		const { ref, defId } = makeURI(entry);
		seen.def = { ...seen.schema };
		if (defId) seen.defId = defId;
		const schema = seen.schema;
		for (const key in schema) delete schema[key];
		schema.$ref = ref;
	};
	if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (schema === entry[0]) {
			extractToDef(entry);
			continue;
		}
		if (ctx.external) {
			const ext = ctx.external.registry.get(entry[0])?.id;
			if (schema !== entry[0] && ext) {
				extractToDef(entry);
				continue;
			}
		}
		if (ctx.metadataRegistry.get(entry[0])?.id) {
			extractToDef(entry);
			continue;
		}
		if (seen.cycle) {
			extractToDef(entry);
			continue;
		}
		if (seen.count > 1) {
			if (ctx.reused === "ref") extractToDef(entry);
		}
	}
	if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
/** Rewrites `anyOf: [{type: "a"}, {type: "b"}]` to `type: ["a", "b"]`, which every JSON Schema draft treats as equivalent and most consumers render far better for the nullable case. Only branches that are a bare type assertion qualify — anything carrying a constraint, `$ref`, `const` or metadata is left alone. Runs after `flattenRef`, so a branch an override decorated or `$defs` extraction turned into a `$ref` is no longer bare and correctly stays in `anyOf`. `oneOf` is excluded: `integer` and `number` overlap, so "exactly one" and "at least one" are not the same there. OpenAPI 3.0 is excluded: its `type` must be a single string. */
function compactTypeUnion(schema) {
	const options = schema.anyOf;
	if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
	const types = [];
	for (const option of options) {
		if (!option || typeof option !== "object") return;
		compactTypeUnion(option);
		const keys = Object.keys(option);
		if (keys.length !== 1 || keys[0] !== "type") return;
		const type = option.type;
		for (const member of Array.isArray(type) ? type : [type]) {
			if (typeof member !== "string") return;
			if (!types.includes(member)) types.push(member);
		}
	}
	delete schema.anyOf;
	schema.type = types.length === 1 ? types[0] : types;
}
/** Keywords `foldIntersection` knows how to combine. Anything else — `$ref`, `patternProperties`,
* an annotation like `description` — makes a member unfoldable, so a constraint this does not
* understand leaves the `allOf` alone instead of being silently dropped or misattributed. */
var FOLDABLE_KEYS = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]);
var UNION_KEYS = ["oneOf", "anyOf"];
/** A member's constraint on a key it does not declare itself. A `catchall` states one; `false`, an absent `additionalProperties`, and the empty schema a loose object emits state nothing. */
function undeclaredConstraint(member) {
	const extra = member.additionalProperties;
	if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
	return Object.keys(extra).length ? extra : null;
}
/** Combines object members into the single object they describe together, or returns `null` if any of them carries a keyword outside {@link FOLDABLE_KEYS}. */
function foldObjects(members) {
	const objects = [];
	for (const member of members) {
		if (typeof member !== "object" || member.type !== "object") return null;
		for (const key in member) if (!FOLDABLE_KEYS.has(key)) return null;
		objects.push(member);
	}
	const properties = {};
	const required = /* @__PURE__ */ new Set();
	for (const object of objects) {
		for (const key in object.properties) {
			if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
			const parts = [];
			for (const other of objects) {
				const part = other.properties?.[key] ?? undeclaredConstraint(other);
				if (part === null || part === void 0) continue;
				if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
			}
			assignProp(properties, key, parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts });
		}
		for (const key of object.required ?? []) required.add(key);
	}
	const folded = {
		type: "object",
		properties
	};
	if (required.size) folded.required = [...required];
	if (objects.every((object) => object.additionalProperties === false)) folded.additionalProperties = false;
	else {
		const constraints = [];
		for (const object of objects) {
			const constraint = undeclaredConstraint(object);
			if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
		}
		if (constraints.length === 1) folded.additionalProperties = constraints[0];
		else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
	}
	return folded;
}
/** `additionalProperties` in an `allOf` member sees only that member's own `properties`, so two
* closed object members reject each other's keys and the schema validates nothing. Zod's parser
* pools the key sets instead — `handleIntersectionResults` reports a key as unrecognized only when
* *every* side rejects it — so the emitted schema has to pool them too, and folding the members
* into one object is the encoding that says so on every target.
*
* This runs from `finalize`, after `extractDefs`, which is what keeps it clear of the `$ref`
* machinery: a member extracted into `$defs` is already a `$ref` by now and declines to fold, so it
* keeps its reference and its own closedness rather than being inlined as a stale copy. */
function foldIntersection(json) {
	const allOf = json.allOf;
	if (!Array.isArray(allOf) || allOf.length < 2) return;
	for (const key of FOLDABLE_KEYS) if (key in json) return;
	const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
	let folded = null;
	if (!unions.length) folded = foldObjects(allOf);
	else {
		const union = unions[0];
		const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
		if (Object.keys(union).length !== 1) return;
		const rest = allOf.filter((m) => m !== union);
		const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
		if (branches.some((b) => !b)) return;
		folded = { [keyword]: branches };
	}
	if (!folded) return;
	delete json.allOf;
	assignProps(json, folded);
}
function finalize(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	const flattenRef = (zodSchema) => {
		const seen = ctx.seen.get(zodSchema);
		if (seen.ref === null) return;
		const schema = seen.def ?? seen.schema;
		const _cached = { ...schema };
		const ref = seen.ref;
		seen.ref = null;
		if (ref) {
			flattenRef(ref);
			const refSeen = ctx.seen.get(ref);
			const refSchema = refSeen.schema;
			if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
				schema.allOf = schema.allOf ?? [];
				schema.allOf.push(refSchema);
			} else assignProps(schema, refSchema);
			assignProps(schema, _cached);
			if (zodSchema._zod.parent === ref) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (!(key in _cached)) delete schema[key];
			}
			if (refSchema.$ref && refSeen.def) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) delete schema[key];
			}
		}
		const parent = zodSchema._zod.parent;
		if (parent && parent !== ref) {
			flattenRef(parent);
			const parentSeen = ctx.seen.get(parent);
			if (parentSeen?.schema.$ref) {
				schema.$ref = parentSeen.schema.$ref;
				if (parentSeen.def) for (const key in schema) {
					if (key === "$ref" || key === "allOf") continue;
					if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) delete schema[key];
				}
			}
		}
		ctx.override({
			zodSchema,
			jsonSchema: schema,
			path: seen.path ?? []
		});
	};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
		for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
		if (ctx.target !== "openapi-3.0") for (const entry of ctx.seen.entries()) compactTypeUnion(entry[1].def ?? entry[1].schema);
		for (const rewrite of ctx.deferred) rewrite();
		if (ctx.intersections.length) {
			const carriers = /* @__PURE__ */ new Map();
			for (const seen of ctx.seen.values()) for (const json of [seen.schema, seen.def]) {
				const allOf = json?.allOf;
				if (!Array.isArray(allOf)) continue;
				const existing = carriers.get(allOf);
				if (existing) existing.push(json);
				else carriers.set(allOf, [json]);
			}
			for (const allOf of ctx.intersections) for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
		}
	}
	const result = {};
	if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
	else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
	else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
	else if (ctx.target === "openapi-3.0") {}
	if (ctx.external?.uri) {
		const id = ctx.external.registry.get(schema)?.id;
		if (!id) throw new Error("Schema is missing an `id` property");
		result.$id = ctx.external.uri(id);
	}
	assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
	const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
	if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
	const defs = ctx.external?.defs ?? {};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.def && seen.defId) {
			if (seen.def.id === seen.defId) delete seen.def.id;
			assignProp(defs, seen.defId, seen.def);
		}
	}
	if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
	if (ctx.external) {} else if (Object.keys(defs).length > 0) {
		if (ctx.target === "draft-2020-12") result.$defs = defs;
		else result.definitions = defs;
	}
	try {
		const finalized = JSON.parse(JSON.stringify(result));
		Object.defineProperty(finalized, "~standard", {
			value: {
				...schema["~standard"],
				jsonSchema: {
					input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
					output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
				}
			},
			enumerable: false,
			writable: false
		});
		return finalized;
	} catch (_err) {
		throw new Error("Error converting schema to JSON.");
	}
}
function isTransforming(_schema, _ctx) {
	const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
	if (ctx.seen.has(_schema)) return false;
	ctx.seen.add(_schema);
	const def = _schema._zod.def;
	if (def.type === "transform") return true;
	if (def.type === "array") return isTransforming(def.element, ctx);
	if (def.type === "set") return isTransforming(def.valueType, ctx);
	if (def.type === "lazy") return isTransforming(def.getter(), ctx);
	if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") return isTransforming(def.innerType, ctx);
	if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
	if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
	if (def.type === "pipe") {
		if (_schema._zod.traits.has("$ZodCodec")) return true;
		return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
	}
	if (def.type === "object") {
		for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
		return false;
	}
	if (def.type === "union") {
		for (const option of def.options) if (isTransforming(option, ctx)) return true;
		return false;
	}
	if (def.type === "tuple") {
		for (const item of def.items) if (isTransforming(item, ctx)) return true;
		if (def.rest && isTransforming(def.rest, ctx)) return true;
		return false;
	}
	return false;
}
/**
* Creates a toJSONSchema method for a schema instance.
* This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
*/
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
	const ctx = initializeContext({
		...params,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
	const { libraryOptions, target } = params ?? {};
	const ctx = initializeContext({
		...libraryOptions ?? {},
		target,
		io,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
// node_modules/zod/v4/core/json-schema-processors.js
var narrowMin = (agg, key, value) => {
	if (agg[key] === void 0 || value > agg[key]) agg[key] = value;
};
var narrowMax = (agg, key, value) => {
	if (agg[key] === void 0 || value < agg[key]) agg[key] = value;
};
var narrowBoth = (agg, value) => {
	narrowMin(agg, "minimum", value);
	narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
	agg.multipleOf ?? (agg.multipleOf = []);
	if (!agg.multipleOf.includes(value)) agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
	agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
	agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
	agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
	agg.format = format;
	if (format.includes("int")) agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
	setFormat(agg, def.format);
	const [minimum, maximum] = ranges[def.format];
	narrowMin(agg, "minimum", minimum);
	narrowMax(agg, "maximum", maximum);
};
var contributors = {
	greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
	less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
	multiple_of: (agg, def) => addDivisor(agg, def.value),
	number_format: formatContributor(NUMBER_FORMAT_RANGES),
	bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
	min_length: minContributor,
	max_length: maxContributor,
	length_equals: (agg, def) => narrowBoth(agg, def.length),
	min_size: minContributor,
	max_size: maxContributor,
	size_equals: (agg, def) => narrowBoth(agg, def.size),
	string_format: (agg, def) => {
		setFormat(agg, def.format);
		if (def.pattern) addPattern(agg, def.pattern);
		if (def.format === "base64" || def.format === "base64url") agg.contentEncoding = def.format;
		if (def.local || def.precision === -1) agg.laxFormat = true;
	},
	mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
	const agg = {};
	const def = schema._zod.def;
	const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
	for (const ch of list) contributors[ch._zod.def.check]?.(agg, ch._zod.def);
	const bag = schema._zod.bag;
	if (bag.minimum !== void 0) narrowMin(agg, "minimum", bag.minimum);
	if (bag.exclusiveMinimum !== void 0) narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
	if (bag.maximum !== void 0) narrowMax(agg, "maximum", bag.maximum);
	if (bag.exclusiveMaximum !== void 0) narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
	if (bag.multipleOf !== void 0) addDivisor(agg, bag.multipleOf);
	if (bag.format !== void 0) {
		agg.format ?? (agg.format = bag.format);
		if (bag.format.includes("int")) agg.isInt = true;
	}
	if (bag.mime) intersectMime(agg, bag.mime);
	for (const pattern of bag.patterns ?? []) addPattern(agg, pattern);
	return agg;
}
var formatMap = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
};
var exactPatterns = /* @__PURE__ */ new Map([[base64Charset, base64], [base64urlCharset, base64url]]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
	const json = _json;
	json.type = "string";
	const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minLength = minimum;
	if (typeof maximum === "number") json.maxLength = maximum;
	if (format) {
		json.format = formatMap[format] ?? format;
		if (json.format === "") delete json.format;
		if (format === "time" || laxFormat) delete json.format;
	}
	if (contentEncoding) json.contentEncoding = contentEncoding;
	if (patterns && patterns.size > 0) {
		const patternList = [...patterns].map(exactPattern);
		if (patternList.length === 1) json.pattern = patternList[0].source;
		else if (patternList.length > 1) json.allOf = [...patternList.map((regex) => ({
			...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: regex.source
		}))];
	}
};
var numberProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
	json.type = isInt ? "integer" : "number";
	const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
	const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
	const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
	if (exMin) {
		if (legacy) {
			json.minimum = exclusiveMinimum;
			json.exclusiveMinimum = true;
		} else json.exclusiveMinimum = exclusiveMinimum;
	} else if (typeof minimum === "number") json.minimum = minimum;
	if (exMax) {
		if (legacy) {
			json.maximum = exclusiveMaximum;
			json.exclusiveMaximum = true;
		} else json.exclusiveMaximum = exclusiveMaximum;
	} else if (typeof maximum === "number") json.maximum = maximum;
	if (multipleOf) {
		const divisors = /* @__PURE__ */ new Set();
		for (const divisor of multipleOf) if (Number.isFinite(divisor) && divisor !== 0) divisors.add(Math.abs(divisor));
		else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
		const [first, ...rest] = divisors;
		if (first !== void 0) json.multipleOf = first;
		if (rest.length) json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
	}
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
	json.type = "boolean";
};
var neverProcessor = (_schema, _ctx, json, _params) => {
	json.not = {};
};
var enumProcessor = (schema, _ctx, json, _params) => {
	const def = schema._zod.def;
	const values = getEnumValues(def.entries);
	if (values.length === 0) {
		json.not = {};
		return;
	}
	if (values.every((v) => typeof v === "number")) json.type = "number";
	if (values.every((v) => typeof v === "string")) json.type = "string";
	json.enum = values;
};
var literalProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	if (def.values.length === 0) {
		json.not = {};
		return;
	}
	const vals = [];
	for (const val of def.values) if (val === void 0) {
		if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof val === "bigint") {
		if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema")) return;
		vals.push(Number(val));
	} else vals.push(val);
	if (vals.length === 0) {} else if (vals.length === 1) {
		const val = vals[0];
		json.type = val === null ? "null" : typeof val;
		if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") json.enum = [val];
		else json.const = val;
	} else {
		if (vals.every((v) => typeof v === "number")) json.type = "number";
		if (vals.every((v) => typeof v === "string")) json.type = "string";
		if (vals.every((v) => typeof v === "boolean")) json.type = "boolean";
		if (vals.every((v) => v === null)) json.type = "null";
		json.enum = vals;
	}
};
var customProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
	json.type = "array";
	json.items = processSchema(def.element, ctx, {
		...params,
		path: [...params.path, "items"]
	});
};
function inputOptin(schema) {
	const def = schema._zod.def;
	if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) return inputOptin(def.out);
	if (def.type === "catch") return inputOptin(def.innerType);
	return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const shape = def.shape;
	if (Object.getOwnPropertySymbols(shape).length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) return;
	json.type = "object";
	json.properties = {};
	for (const key in shape) assignProp(json.properties, key, processSchema(shape[key], ctx, {
		...params,
		path: [
			...params.path,
			"properties",
			key
		]
	}));
	const requiredKeys = [];
	for (const key of Object.keys(shape)) {
		const field = def.shape[key];
		if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) requiredKeys.push(key);
	}
	if (requiredKeys.length > 0) json.required = requiredKeys;
	if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
	else if (!def.catchall) {
		if (ctx.io === "output") json.additionalProperties = false;
	} else if (def.catchall) json.additionalProperties = processSchema(def.catchall, ctx, {
		...params,
		path: [...params.path, "additionalProperties"]
	});
};
var unionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const isExclusive = def.inclusive === false;
	const options = def.options.map((x, i) => processSchema(x, ctx, {
		...params,
		path: [
			...params.path,
			isExclusive ? "oneOf" : "anyOf",
			i
		]
	}));
	if (isExclusive) json.oneOf = options;
	else json.anyOf = options;
};
var intersectionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const a = processSchema(def.left, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			0
		]
	});
	const b = processSchema(def.right, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			1
		]
	});
	const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
	const allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
	json.allOf = allOf;
	ctx.intersections.push(allOf);
};
/** JSON object keys are always strings, so a numeric record key schema is re-expressed over the
* numeric-string form the record parser matches. Deferred to `finalize`, after the flatten: a key
* behind a wrapper only carries its own `type` before then, and a union key only has its branches.
*
* A numeric bound cannot apply to a property name, so `minimum` and its siblings are dropped rather
* than carried over: keeping them beside `type: "string"` reproduces the match-nothing schema this
* exists to fix. A key that carries one therefore emits wider than the record parses — `z.record(z.number().min(5), V)`
* accepts `"3"` — which is the deliberate trade, since throwing on it would reject an ordinary schema
* outright. */
function stringifyKeyNames(bySchema, json, visited) {
	if (json.$ref) {
		if (visited.has(json)) return json;
		visited.add(json);
		const def = bySchema.get(json)?.def;
		if (!def) return json;
		const inlined = stringifyKeyNames(bySchema, def, visited);
		return inlined === def ? json : inlined;
	}
	for (const keyword of ["anyOf", "oneOf"]) {
		const branches = json[keyword];
		if (!Array.isArray(branches)) continue;
		const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
		if (mapped.some((branch, i) => branch !== branches[i])) json = {
			...json,
			[keyword]: mapped
		};
	}
	const types = Array.isArray(json.type) ? json.type : [json.type];
	const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
	const values = json.enum ?? (json.const !== void 0 ? [json.const] : void 0);
	if (!numericType && !values?.some((v) => typeof v === "number")) return json;
	const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
	if (rest.enum) rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
	else if (typeof rest.const === "number") rest.const = String(rest.const);
	if (!numericType) return rest;
	rest.type = "string";
	if (!values) rest.pattern = (types.includes("number") ? number$1 : integer).source;
	return rest;
}
/** Every record of one conversion, so the carriers are found in a single pass rather than once per record. */
var pendingRecords = /* @__PURE__ */ new WeakMap();
function rewriteKeyNames(ctx) {
	const bySchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.values()) if (entry.def && !bySchema.has(entry.schema)) bySchema.set(entry.schema, entry);
	const rewrites = /* @__PURE__ */ new Map();
	for (const record of pendingRecords.get(ctx) ?? []) {
		const seen = ctx.seen.get(record);
		const names = (seen?.def ?? seen?.schema)?.propertyNames;
		if (!names || names === true || rewrites.has(names)) continue;
		const rewritten = stringifyKeyNames(bySchema, names, /* @__PURE__ */ new Set());
		if (rewritten !== names) rewrites.set(names, rewritten);
	}
	if (!rewrites.size) return;
	for (const entry of ctx.seen.values()) for (const carrier of [entry.schema, entry.def]) {
		const rewritten = carrier && rewrites.get(carrier.propertyNames);
		if (rewritten) carrier.propertyNames = rewritten;
	}
}
var recordProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	json.type = "object";
	const keyType = def.keyType;
	const patterns = aggregateChecks(keyType).patterns;
	if (def.mode === "loose" && patterns && patterns.size > 0) {
		const valueSchema = processSchema(def.valueType, ctx, {
			...params,
			path: [
				...params.path,
				"patternProperties",
				"*"
			]
		});
		json.patternProperties = {};
		for (const pattern of patterns) assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
	} else {
		if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
			json.propertyNames = processSchema(def.keyType, ctx, {
				...params,
				path: [...params.path, "propertyNames"]
			});
			let pending = pendingRecords.get(ctx);
			if (!pending) {
				pending = [];
				pendingRecords.set(ctx, pending);
				ctx.deferred.push(() => rewriteKeyNames(ctx));
			}
			pending.push(schema);
		}
		json.additionalProperties = processSchema(def.valueType, ctx, {
			...params,
			path: [...params.path, "additionalProperties"]
		});
	}
	const keyValues = keyType._zod.values;
	const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== void 0;
	if (keyValues && !def.partial && !omittableOnInput) {
		const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
		if (validKeyValues.length > 0) json.required = validKeyValues.map(String);
	}
};
var nullableProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const inner = processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	if (ctx.target === "openapi-3.0") {
		seen.ref = def.innerType;
		json.nullable = true;
	} else json.anyOf = [inner, { type: "null" }];
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
/** Round-trips a default value through JSON so the emitted schema is guaranteed to be valid JSON.
* A BigInt has no reliable encoding, so it goes through `unrepresentable` like any other
* unrepresentable value. Returns a sentinel when the caller must not write a default of its own. */
var UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
	let unrepresentable = false;
	const serialized = JSON.stringify(value, (_, val) => {
		if (typeof val !== "bigint") return val;
		unrepresentable = true;
		return null;
	});
	if (!unrepresentable) return JSON.parse(serialized);
	handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
	return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	if (ctx.io !== "input") return;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	let catchValue;
	try {
		catchValue = def.catchValue(void 0);
	} catch {
		handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	const inIsTransform = def.in._zod.traits.has("$ZodTransform");
	const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
	processSchema(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
// node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
var initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue) => {
		self.issues.push(issue);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues) => {
		self.issues.push(...issues);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
var ZodRealError = /*@__PURE__*/ $constructor("ZodError", initializer, void 0, { Parent: Error });
// node_modules/zod/v4/classic/parse.js
var parse$1 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
// node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
	if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
	if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
var ZodType = /*@__PURE__*/ $constructor("ZodType", (inst, def) => {
	_ensureDefaultLocale();
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
	return inst;
}, {
	check(...chks) {
		const def = this.def;
		return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
			check: ch,
			def: { check: "custom" },
			onattach: []
		} } : ch)] }), { parent: true });
	},
	with(...chks) {
		return this.check(...chks);
	},
	clone(def, params) {
		return clone(this, def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta) {
		reg.add(this, meta);
		return this;
	},
	refine(check, params) {
		return this.check(refine(check, params));
	},
	superRefine(refinement, params) {
		return this.check(superRefine(refinement, params));
	},
	overwrite(fn) {
		return this.check(/* @__PURE__ */ _overwrite(fn));
	},
	optional() {
		return optional(this);
	},
	exactOptional() {
		return exactOptional(this);
	},
	nullable() {
		return nullable(this);
	},
	nullish() {
		return optional(nullable(this));
	},
	nonoptional(params) {
		return nonoptional(this, params);
	},
	array() {
		return array(this);
	},
	or(arg) {
		return union([this, arg]);
	},
	and(arg) {
		return intersection(this, arg);
	},
	transform(tx) {
		return pipe(this, transform(tx));
	},
	default(d) {
		return _default(this, d);
	},
	prefault(d) {
		return prefault(this, d);
	},
	catch(params) {
		return _catch(this, params);
	},
	pipe(target) {
		return pipe(this, target);
	},
	readonly() {
		return readonly(this);
	},
	describe(description) {
		const cl = this.clone();
		globalRegistry.add(cl, { description });
		return cl;
	},
	meta(...args) {
		if (args.length === 0) return globalRegistry.get(this);
		const cl = this.clone();
		globalRegistry.add(cl, args[0]);
		return cl;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	},
	get "~standard"() {
		return hide(this, "~standard", {
			...standardProps(this),
			jsonSchema: {
				input: createStandardJSONSchemaMethod(this, "input"),
				output: createStandardJSONSchemaMethod(this, "output")
			}
		});
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	},
	parse: function _parse(data, params) {
		return parse$1(this, data, params, { callee: _parse });
	},
	parseAsync: async function _parseAsync(data, params) {
		return await parseAsync(this, data, params, { callee: _parseAsync });
	},
	safeParse(data, params) {
		return safeParse(this, data, params);
	},
	async safeParseAsync(data, params) {
		return safeParseAsync(this, data, params);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(value) {
		own(this, "spa", value);
	},
	validate(data, params) {
		return validate(this, data, params);
	},
	validateAsync(data, params) {
		return validateAsync$1(this, data, params);
	},
	encode: function _encode(data, params) {
		return encode(this, data, params, { callee: _encode });
	},
	decode: function _decode(data, params) {
		return decode(this, data, params, { callee: _decode });
	},
	encodeAsync: async function _encodeAsync(data, params) {
		return await encodeAsync(this, data, params, { callee: _encodeAsync });
	},
	decodeAsync: async function _decodeAsync(data, params) {
		return await decodeAsync(this, data, params, { callee: _decodeAsync });
	},
	safeEncode(data, params) {
		return safeEncode(this, data, params);
	},
	safeDecode(data, params) {
		return safeDecode(this, data, params);
	},
	async safeEncodeAsync(data, params) {
		return safeEncodeAsync(this, data, params);
	},
	async safeDecodeAsync(data, params) {
		return safeDecodeAsync(this, data, params);
	},
	toJSONSchema(params) {
		return createToJSONSchemaMethod(this, {})(params);
	},
	get description() {
		return globalRegistry.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
});
/** @internal */
var _ZodString = /*@__PURE__*/ $constructor("_ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /*@__PURE__*/ derived({
	format: (inst) => aggregateChecks(inst).format ?? null,
	minLength: (inst) => aggregateChecks(inst).minimum ?? null,
	maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
	regex(...args) {
		return this.check(/* @__PURE__ */ _regex(...args));
	},
	includes(...args) {
		return this.check(/* @__PURE__ */ _includes(...args));
	},
	startsWith(...args) {
		return this.check(/* @__PURE__ */ _startsWith(...args));
	},
	endsWith(...args) {
		return this.check(/* @__PURE__ */ _endsWith(...args));
	},
	min(...args) {
		return this.check(/* @__PURE__ */ _minLength(...args));
	},
	max(...args) {
		return this.check(/* @__PURE__ */ _maxLength(...args));
	},
	length(...args) {
		return this.check(/* @__PURE__ */ _length(...args));
	},
	nonempty(...args) {
		return this.check(/* @__PURE__ */ _minLength(1, ...args));
	},
	lowercase(params) {
		return this.check(/* @__PURE__ */ _lowercase(params));
	},
	uppercase(params) {
		return this.check(/* @__PURE__ */ _uppercase(params));
	},
	trim() {
		return this.check(/* @__PURE__ */ _trim());
	},
	normalize(...args) {
		return this.check(/* @__PURE__ */ _normalize(...args));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ _toLowerCase());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ _toUpperCase());
	},
	slugify() {
		return this.check(/* @__PURE__ */ _slugify());
	}
}));
var ZodString = /*@__PURE__*/ $constructor("ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	_ZodString.init(inst, def);
}, {
	email(params) {
		return this.check(/* @__PURE__ */ _email(ZodEmail, params));
	},
	url(params) {
		return this.check(/* @__PURE__ */ _url(ZodURL, params));
	},
	jwt(params) {
		return this.check(/* @__PURE__ */ _jwt(ZodJWT, params));
	},
	emoji(params) {
		return this.check(/* @__PURE__ */ _emoji(ZodEmoji, params));
	},
	guid(params) {
		return this.check(/* @__PURE__ */ _guid(ZodGUID, params));
	},
	uuid(params) {
		return this.check(/* @__PURE__ */ _uuid(ZodUUID, params));
	},
	uuidv4(params) {
		return this.check(/* @__PURE__ */ _uuidv4(ZodUUID, params));
	},
	uuidv6(params) {
		return this.check(/* @__PURE__ */ _uuidv6(ZodUUID, params));
	},
	uuidv7(params) {
		return this.check(/* @__PURE__ */ _uuidv7(ZodUUID, params));
	},
	nanoid(params) {
		return this.check(/* @__PURE__ */ _nanoid(ZodNanoID, params));
	},
	cuid(params) {
		return this.check(/* @__PURE__ */ _cuid(ZodCUID, params));
	},
	cuid2(params) {
		return this.check(/* @__PURE__ */ _cuid2(ZodCUID2, params));
	},
	ulid(params) {
		return this.check(/* @__PURE__ */ _ulid(ZodULID, params));
	},
	base64(params) {
		return this.check(/* @__PURE__ */ _base64(ZodBase64, params));
	},
	base64url(params) {
		return this.check(/* @__PURE__ */ _base64url(ZodBase64URL, params));
	},
	xid(params) {
		return this.check(/* @__PURE__ */ _xid(ZodXID, params));
	},
	ksuid(params) {
		return this.check(/* @__PURE__ */ _ksuid(ZodKSUID, params));
	},
	ipv4(params) {
		return this.check(/* @__PURE__ */ _ipv4(ZodIPv4, params));
	},
	ipv6(params) {
		return this.check(/* @__PURE__ */ _ipv6(ZodIPv6, params));
	},
	cidrv4(params) {
		return this.check(/* @__PURE__ */ _cidrv4(ZodCIDRv4, params));
	},
	cidrv6(params) {
		return this.check(/* @__PURE__ */ _cidrv6(ZodCIDRv6, params));
	},
	e164(params) {
		return this.check(/* @__PURE__ */ _e164(ZodE164, params));
	},
	datetime(params) {
		return this.check(/* @__PURE__ */ _isoDateTime(ZodISODateTime, params));
	},
	date(params) {
		return this.check(/* @__PURE__ */ _isoDate(ZodISODate, params));
	},
	time(params) {
		return this.check(/* @__PURE__ */ _isoTime(ZodISOTime, params));
	},
	duration(params) {
		return this.check(/* @__PURE__ */ _isoDuration(ZodISODuration, params));
	}
});
function string(params) {
	return /* @__PURE__ */ _string(ZodString, params);
}
var ZodStringFormat = /*@__PURE__*/ $constructor("ZodStringFormat", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	_ZodString.init(inst, def);
});
var ZodISODateTime = /*@__PURE__*/ $constructor("ZodISODateTime", (inst, def) => {
	$ZodISODateTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodISODate = /*@__PURE__*/ $constructor("ZodISODate", (inst, def) => {
	$ZodISODate.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodISOTime = /*@__PURE__*/ $constructor("ZodISOTime", (inst, def) => {
	$ZodISOTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodISODuration = /*@__PURE__*/ $constructor("ZodISODuration", (inst, def) => {
	$ZodISODuration.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodEmail = /*@__PURE__*/ $constructor("ZodEmail", (inst, def) => {
	$ZodEmail.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodGUID = /*@__PURE__*/ $constructor("ZodGUID", (inst, def) => {
	$ZodGUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodUUID = /*@__PURE__*/ $constructor("ZodUUID", (inst, def) => {
	$ZodUUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodURL = /*@__PURE__*/ $constructor("ZodURL", (inst, def) => {
	$ZodURL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodEmoji = /*@__PURE__*/ $constructor("ZodEmoji", (inst, def) => {
	$ZodEmoji.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodNanoID = /*@__PURE__*/ $constructor("ZodNanoID", (inst, def) => {
	$ZodNanoID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
var ZodCUID = /*@__PURE__*/ $constructor("ZodCUID", (inst, def) => {
	$ZodCUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /*@__PURE__*/ $constructor("ZodCUID2", (inst, def) => {
	$ZodCUID2.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodULID = /*@__PURE__*/ $constructor("ZodULID", (inst, def) => {
	$ZodULID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodXID = /*@__PURE__*/ $constructor("ZodXID", (inst, def) => {
	$ZodXID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodKSUID = /*@__PURE__*/ $constructor("ZodKSUID", (inst, def) => {
	$ZodKSUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /*@__PURE__*/ $constructor("ZodIPv4", (inst, def) => {
	$ZodIPv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /*@__PURE__*/ $constructor("ZodIPv6", (inst, def) => {
	$ZodIPv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /*@__PURE__*/ $constructor("ZodCIDRv4", (inst, def) => {
	$ZodCIDRv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /*@__PURE__*/ $constructor("ZodCIDRv6", (inst, def) => {
	$ZodCIDRv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodBase64 = /*@__PURE__*/ $constructor("ZodBase64", (inst, def) => {
	$ZodBase64.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /*@__PURE__*/ $constructor("ZodBase64URL", (inst, def) => {
	$ZodBase64URL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodE164 = /*@__PURE__*/ $constructor("ZodE164", (inst, def) => {
	$ZodE164.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodJWT = /*@__PURE__*/ $constructor("ZodJWT", (inst, def) => {
	$ZodJWT.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodNumber = /*@__PURE__*/ $constructor("ZodNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
	inst.isFinite = true;
}, /*@__PURE__*/ derived({
	minValue: (inst) => {
		const { minimum, exclusiveMinimum } = aggregateChecks(inst);
		return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
	},
	maxValue: (inst) => {
		const { maximum, exclusiveMaximum } = aggregateChecks(inst);
		return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
	},
	isInt: (inst) => {
		const { isInt, multipleOf } = aggregateChecks(inst);
		return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
	},
	format: (inst) => aggregateChecks(inst).format ?? null
}, {
	gt(value, params) {
		return this.check(/* @__PURE__ */ _gt(value, params));
	},
	gte(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	min(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	lt(value, params) {
		return this.check(/* @__PURE__ */ _lt(value, params));
	},
	lte(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	max(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	int(params) {
		return this.check(int(params));
	},
	safe(params) {
		return this.check(int(params));
	},
	positive(params) {
		return this.check(/* @__PURE__ */ _gt(0, params));
	},
	nonnegative(params) {
		return this.check(/* @__PURE__ */ _gte(0, params));
	},
	negative(params) {
		return this.check(/* @__PURE__ */ _lt(0, params));
	},
	nonpositive(params) {
		return this.check(/* @__PURE__ */ _lte(0, params));
	},
	multipleOf(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	step(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	finite() {
		return this;
	}
}));
function number(params) {
	return /* @__PURE__ */ _number(ZodNumber, params);
}
var ZodNumberFormat = /*@__PURE__*/ $constructor("ZodNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodNumber.init(inst, def);
});
function int(params) {
	return /* @__PURE__ */ _int(ZodNumberFormat, params);
}
var ZodBoolean = /*@__PURE__*/ $constructor("ZodBoolean", (inst, def) => {
	$ZodBoolean.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean(params) {
	return /* @__PURE__ */ _boolean(ZodBoolean, params);
}
var ZodUnknown = /*@__PURE__*/ $constructor("ZodUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => void 0;
});
function unknown() {
	return /* @__PURE__ */ _unknown(ZodUnknown);
}
var ZodNever = /*@__PURE__*/ $constructor("ZodNever", (inst, def) => {
	$ZodNever.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
	return /* @__PURE__ */ _never(ZodNever, params);
}
var ZodArray = /*@__PURE__*/ $constructor("ZodArray", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodArray.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
	inst.element = def.element;
}, {
	min(n, params) {
		return this.check(/* @__PURE__ */ _minLength(n, params));
	},
	nonempty(params) {
		return this.check(/* @__PURE__ */ _minLength(1, params));
	},
	max(n, params) {
		return this.check(/* @__PURE__ */ _maxLength(n, params));
	},
	length(n, params) {
		return this.check(/* @__PURE__ */ _length(n, params));
	},
	unwrap() {
		return this.element;
	}
});
function array(element, params) {
	return /* @__PURE__ */ _array(ZodArray, element, params);
}
var ZodObject = /*@__PURE__*/ $constructor("ZodObject", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodObjectJIT.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
	keyof() {
		return _enum(Object.keys(this._zod.def.shape));
	},
	catchall(catchall) {
		return this.clone(mergeDefs(this._zod.def, { catchall }));
	},
	passthrough() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	loose() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	strict() {
		return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
	},
	strip() {
		return this.clone(mergeDefs(this._zod.def, { catchall: void 0 }));
	},
	extend(incoming) {
		return extend(this, incoming);
	},
	safeExtend(incoming) {
		return safeExtend(this, incoming);
	},
	merge(other) {
		return merge(this, other);
	},
	pick(mask) {
		return pick(this, mask);
	},
	omit(mask) {
		return omit(this, mask);
	},
	partial(...args) {
		return partial(ZodOptional, this, args[0]);
	},
	exactPartial(...args) {
		return partial(ZodExactOptional, this, args[0], "exactPartial");
	},
	required(...args) {
		return required(ZodNonOptional, this, args[0]);
	}
});
function object(shape, params) {
	return new ZodObject({
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	});
}
var ZodUnion = /*@__PURE__*/ $constructor("ZodUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
	inst.options = def.options;
});
function union(options, params) {
	return new ZodUnion({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
var ZodIntersection = /*@__PURE__*/ $constructor("ZodIntersection", (inst, def) => {
	$ZodIntersection.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
	return new ZodIntersection({
		type: "intersection",
		left,
		right
	});
}
var ZodRecord = /*@__PURE__*/ $constructor("ZodRecord", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodRecord.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
	inst.keyType = def.keyType;
	inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
	if (!valueType || !valueType._zod) return new ZodRecord({
		type: "record",
		keyType: string(),
		valueType: keyType,
		...normalizeParams(valueType)
	});
	return new ZodRecord({
		type: "record",
		keyType,
		valueType,
		...normalizeParams(params)
	});
}
var ZodEnum = /*@__PURE__*/ $constructor("ZodEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
	inst.enum = def.entries;
	inst.options = [...inst._zod.values];
	const keys = new Set(Object.keys(def.entries));
	inst.extract = (values, params) => {
		const newEntries = {};
		for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
	inst.exclude = (values, params) => {
		const newEntries = { ...def.entries };
		for (const value of values) if (keys.has(value)) delete newEntries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
});
function _enum(values, params) {
	return new ZodEnum({
		type: "enum",
		entries: Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values,
		...normalizeParams(params)
	});
}
var ZodLiteral = /*@__PURE__*/ $constructor("ZodLiteral", (inst, def) => {
	$ZodLiteral.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
	inst.values = new Set(def.values);
	Object.defineProperty(inst, "value", { get() {
		if (def.values.length > 1) throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return def.values[0];
	} });
});
function literal(value, params) {
	return new ZodLiteral({
		type: "literal",
		values: Array.isArray(value) ? value : [value],
		...normalizeParams(params)
	});
}
var ZodTransform = /*@__PURE__*/ $constructor("ZodTransform", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTransform.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
	inst._zod.parse = (payload, _ctx) => {
		if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = inst);
				payload.issues.push(issue(_issue));
			}
		};
		const output = def.transform(payload.value, payload);
		if (output instanceof Promise) return output.then((output) => {
			payload.value = output;
			return payload;
		});
		payload.value = output;
		return payload;
	};
});
function transform(fn) {
	return new ZodTransform({
		type: "transform",
		transform: fn
	});
}
var ZodOptional = /*@__PURE__*/ $constructor("ZodOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
	return new ZodOptional({
		type: "optional",
		innerType
	});
}
var ZodExactOptional = /*@__PURE__*/ $constructor("ZodExactOptional", (inst, def) => {
	$ZodExactOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
	return new ZodExactOptional({
		type: "optional",
		innerType
	});
}
var ZodNullable = /*@__PURE__*/ $constructor("ZodNullable", (inst, def) => {
	$ZodNullable.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
	return new ZodNullable({
		type: "nullable",
		innerType
	});
}
var ZodDefault = /*@__PURE__*/ $constructor("ZodDefault", (inst, def) => {
	$ZodDefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
	return new ZodDefault({
		type: "default",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
var ZodPrefault = /*@__PURE__*/ $constructor("ZodPrefault", (inst, def) => {
	$ZodPrefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
	return new ZodPrefault({
		type: "prefault",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
var ZodNonOptional = /*@__PURE__*/ $constructor("ZodNonOptional", (inst, def) => {
	$ZodNonOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
	return new ZodNonOptional({
		type: "nonoptional",
		innerType,
		...normalizeParams(params)
	});
}
var ZodCatch = /*@__PURE__*/ $constructor("ZodCatch", (inst, def) => {
	$ZodCatch.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
	return new ZodCatch({
		type: "catch",
		innerType,
		catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
	});
}
var ZodPipe = /*@__PURE__*/ $constructor("ZodPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
	inst.in = def.in;
	inst.out = def.out;
});
function pipe(in_, out) {
	return new ZodPipe({
		type: "pipe",
		in: in_,
		out
	});
}
var ZodReadonly = /*@__PURE__*/ $constructor("ZodReadonly", (inst, def) => {
	$ZodReadonly.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
	return new ZodReadonly({
		type: "readonly",
		innerType
	});
}
var ZodCustom = /*@__PURE__*/ $constructor("ZodCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
	return /* @__PURE__ */ _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
	return /* @__PURE__ */ _superRefine(fn, params);
}
// src/shared/skills.ts
/**
* Skills (PLATFORM_PLAN.md part 3): add-ons that give her new tools. Two kinds:
*  - **Alfie skills**: a folder with `skill.json` (this manifest) and a JavaScript entry file. They run in their
*    own process with Node's permission model: no file access outside their folder and no starting programs
*    unless the manifest asks for it and you approved it.
*  - **MCP servers**: any Model Context Protocol server started by a command (`npx …`, `uvx …`, an .exe). They
*    run with your full rights (Alfie can't sandbox them), which the Skills page says plainly before adding one.
* Every tool from either kind goes through her usual checks: permission (computer actions on), approvals per
* your "When to ask" mode, the activity log and the emergency stop.
*/
/** What an Alfie skill may ask for. Files and programs are enforced; network is shown but can't be enforced yet. */
var SKILL_PERMISSIONS = [
	"files.read",
	"files.write",
	"programs",
	"network"
];
var SKILL_PERMISSION_LABELS = {
	"files.read": "Read files in your shared folders",
	"files.write": "Change files in your shared folders",
	programs: "Start other programs",
	network: "Use the internet"
};
var ID = /^[a-z0-9][a-z0-9-]{1,39}$/;
var skillToolSchema = object({
	name: string().regex(/^[a-z][a-z0-9_]{0,39}$/, "tool names: lower-case letters, digits and _ (max 40)"),
	description: string().min(1).max(1e3),
	/** JSON Schema for the arguments (an object schema). */
	parameters: record(string(), unknown()).default({
		type: "object",
		properties: {}
	}),
	/** How much it can change: read (never changes anything), low, modify, destructive. Default modify. */
	risk: _enum([
		"read",
		"low",
		"modify",
		"destructive"
	]).default("modify")
});
var skillManifestSchema = object({
	id: string().regex(ID, "id: lower-case letters, digits and -, 2–40 characters"),
	name: string().min(1).max(60),
	version: string().regex(/^\d+\.\d+\.\d+/, "version like 1.0.0"),
	author: string().max(80).default(""),
	description: string().max(500).default(""),
	/** The JavaScript file (inside the skill folder) that exports the tools. */
	entry: string().regex(/^[\w./-]+\.(c?js)$/).default("index.js"),
	permissions: array(_enum(SKILL_PERMISSIONS)).default([]),
	tools: array(skillToolSchema).min(1).max(30),
	/** Optional short notes for her about using the skill (shown to the model with the tools). */
	prompt: string().max(1e3).optional()
});
/** Make a skill/server id from a name ("My Notes!" → "my-notes"). */
function slugId(name) {
	const s = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
	return s.length >= 2 ? s : `server-${s || "x"}`;
}
var SKIP = /(^|[\\/])(\.git|\.DS_Store|Thumbs\.db|node_modules[\\/]\.cache)([\\/]|$)|\.alfieskill$|alfie-signing-key\.pem$/i;
/** Check a skill folder: skill.json valid, entry file inside the folder and present, tool names unique, size. */
function checkSkillFolder(folder) {
	if (!(0, node_fs.existsSync)((0, node_path.join)(folder, "skill.json"))) return {
		ok: false,
		error: "That folder has no skill.json (a skill is a folder with skill.json and its code)."
	};
	let raw;
	try {
		raw = JSON.parse((0, node_fs.readFileSync)((0, node_path.join)(folder, "skill.json"), "utf8"));
	} catch (err) {
		return {
			ok: false,
			error: `skill.json couldn't be read: ${err.message}`
		};
	}
	const parsed = skillManifestSchema.safeParse(raw);
	if (!parsed.success) return {
		ok: false,
		error: `skill.json isn't valid: ${parsed.error.issues.map((i) => `${i.path.join(".") || "file"}: ${i.message}`).join("; ")}`
	};
	const entry = (0, node_path.resolve)(folder, parsed.data.entry);
	const rel = (0, node_path.relative)((0, node_path.resolve)(folder), entry);
	if (rel.startsWith("..") || (0, node_path.isAbsolute)(rel)) return {
		ok: false,
		error: "The entry file must be inside the skill folder."
	};
	if (!(0, node_fs.existsSync)(entry)) return {
		ok: false,
		error: `The entry file ${parsed.data.entry} is missing.`
	};
	const names = parsed.data.tools.map((t) => t.name);
	if (new Set(names).size !== names.length) return {
		ok: false,
		error: "Two tools have the same name."
	};
	if (folderBytes(folder) > 52428800) return {
		ok: false,
		error: "That skill is larger than 50 MB."
	};
	return {
		ok: true,
		manifest: parsed.data
	};
}
/** Files of a skill folder (relative paths with /), skipping VCS folders, keys and packages. */
function listSkillFiles(folder, base = folder) {
	const out = [];
	for (const e of (0, node_fs.readdirSync)(folder, { withFileTypes: true })) {
		const p = (0, node_path.join)(folder, e.name);
		const rel = (0, node_path.relative)(base, p).split(node_path.sep).join("/");
		if (SKIP.test(rel)) continue;
		if (e.isDirectory()) out.push(...listSkillFiles(p, base));
		else if (e.isFile()) out.push(rel);
	}
	return out.sort();
}
function digestOf(files) {
	const h = (0, node_crypto.createHash)("sha256");
	for (const p of Object.keys(files).sort()) h.update(`${p}\n${(0, node_crypto.createHash)("sha256").update(files[p]).digest("hex")}\n`);
	return h.digest();
}
/** Short, stable id of a maker's public key (shown to users). */
function keyFingerprint(publicKey) {
	const raw = publicKey.export({
		type: "spki",
		format: "der"
	});
	return (0, node_crypto.createHash)("sha256").update(raw).digest("hex").slice(0, 16).toUpperCase().match(/.{4}/g).join("-");
}
/** A new signing key for a skill maker (PEM, PKCS#8). Keep it secret: it proves later versions are yours. */
function newSigningKey() {
	const { privateKey, publicKey } = (0, node_crypto.generateKeyPairSync)("ed25519");
	return {
		privatePem: privateKey.export({
			type: "pkcs8",
			format: "pem"
		}).toString(),
		fingerprint: keyFingerprint(publicKey)
	};
}
/** Pack a checked skill folder into an .alfieskill (signed if a private key is given). */
function packSkill(folder, privatePem) {
	const check = checkSkillFolder(folder);
	if (!check.ok) throw new Error(check.error);
	const files = {};
	for (const p of listSkillFiles(folder)) files[p] = (0, node_fs.readFileSync)((0, node_path.join)(folder, p));
	const digest = digestOf(files);
	let signature;
	let fingerprint;
	if (privatePem) {
		const key = (0, node_crypto.createPrivateKey)(privatePem);
		const pub = (0, node_crypto.createPublicKey)(key);
		signature = {
			publicKey: pub.export({
				type: "spki",
				format: "der"
			}).toString("base64"),
			value: (0, node_crypto.sign)(null, digest, key).toString("base64")
		};
		fingerprint = keyFingerprint(pub);
	}
	const pkg = {
		format: "alfie-skill",
		formatVersion: 1,
		manifest: check.manifest,
		files: Object.fromEntries(Object.entries(files).map(([p, b]) => [p, b.toString("base64")])),
		digest: digest.toString("hex"),
		...signature ? { signature } : {}
	};
	return {
		bytes: Buffer.from(JSON.stringify(pkg)),
		manifest: check.manifest,
		fingerprint,
		fileCount: Object.keys(files).length
	};
}
/** Read and verify an .alfieskill: format, safe paths, digest, signature. Never trusts what it claims. */
function readSkillPackage(bytes) {
	if (bytes.length > 73400320) return {
		ok: false,
		error: "That package is too large."
	};
	let pkg;
	try {
		pkg = JSON.parse(bytes.toString("utf8"));
	} catch {
		return {
			ok: false,
			error: "That isn't an Alfie skill package."
		};
	}
	if (pkg.format !== "alfie-skill" || pkg.formatVersion !== 1 || typeof pkg.files !== "object" || pkg.files === null) return {
		ok: false,
		error: "That isn't an Alfie skill package (or it's a newer kind this Alfie can't read)."
	};
	const files = {};
	for (const [p, b64] of Object.entries(pkg.files)) {
		const clean = (0, node_path.normalize)(p).split(node_path.sep).join("/");
		if (typeof b64 !== "string" || (0, node_path.isAbsolute)(p) || clean.startsWith("..") || clean.includes("/../") || /^[a-z]:/i.test(p) || SKIP.test(clean)) return {
			ok: false,
			error: `The package contains a file with an unsafe name (${p.slice(0, 80)}).`
		};
		files[clean] = Buffer.from(b64, "base64");
	}
	if (!files["skill.json"]) return {
		ok: false,
		error: "The package has no skill.json."
	};
	const digest = digestOf(files);
	if (typeof pkg.digest !== "string" || pkg.digest !== digest.toString("hex")) return {
		ok: false,
		error: "The package is damaged or was changed after it was made (its contents don't match its fingerprint)."
	};
	let signer = null;
	if (pkg.signature) try {
		const pub = (0, node_crypto.createPublicKey)({
			key: Buffer.from(String(pkg.signature.publicKey), "base64"),
			format: "der",
			type: "spki"
		});
		if (pub.asymmetricKeyType !== "ed25519" || !(0, node_crypto.verify)(null, digest, pub, Buffer.from(String(pkg.signature.value), "base64"))) return {
			ok: false,
			error: "The package's signature doesn't match its contents, so it may have been tampered with."
		};
		signer = keyFingerprint(pub);
	} catch {
		return {
			ok: false,
			error: "The package's signature couldn't be checked."
		};
	}
	const parsed = skillManifestSchema.safeParse(JSON.parse(files["skill.json"].toString("utf8")));
	if (!parsed.success) return {
		ok: false,
		error: "The package's skill.json isn't valid."
	};
	return {
		ok: true,
		manifest: parsed.data,
		files,
		signer
	};
}
function folderBytes(dir) {
	let total = 0;
	for (const e of (0, node_fs.readdirSync)(dir, { withFileTypes: true })) {
		const p = (0, node_path.join)(dir, e.name);
		total += e.isDirectory() ? folderBytes(p) : (0, node_fs.statSync)(p).size;
		if (total > 52428800) break;
	}
	return total;
}
// src/shared/accessories.ts
/**
* Accessories (v0.35): hats, glasses, scarves and so on that any character can wear. Each is a 3D model (.glb) for one
* slot; a character wears at most one per slot, and the user can move, turn and resize it on each character.
*/
var SLOTS = [
	"head",
	"face",
	"neck",
	"back",
	"waist",
	"hand"
];
var isSlot = (v) => typeof v === "string" && SLOTS.includes(v);
var DEFAULT_FIT = {
	x: 0,
	y: 0,
	z: 0,
	rx: 0,
	ry: 0,
	rz: 0,
	size: 1
};
var FIT_LIMITS = {
	move: 2,
	turn: 180,
	size: {
		min: .2,
		max: 3
	}
};
/** A fit read from anywhere, made safe (missing or strange values become the default). */
function cleanFit(v) {
	const o = v && typeof v === "object" ? v : {};
	const n = (k, lo, hi) => {
		const x = o[k];
		return typeof x === "number" && Number.isFinite(x) ? Math.round(Math.min(hi, Math.max(lo, x)) * 1e3) / 1e3 : DEFAULT_FIT[k];
	};
	const m = FIT_LIMITS.move;
	const t = FIT_LIMITS.turn;
	return {
		x: n("x", -m, m),
		y: n("y", -m, m),
		z: n("z", -m, m),
		rx: n("rx", -t, t),
		ry: n("ry", -t, t),
		rz: n("rz", -t, t),
		size: n("size", FIT_LIMITS.size.min, FIT_LIMITS.size.max)
	};
}
var MAX_ACCESSORY_BYTES = 15728640;
var MAX_ACCESSORY_TRIANGLES = 6e4;
/**
* Check a .glb is something Alfie can put on a character: one self-contained file (nothing fetched from elsewhere), not
* too heavy, and without features Alfie doesn't draw. Throws with a plain-words reason.
*/
function checkAccessory(bytes) {
	if (bytes.length > 15728640) throw new Error(`That accessory is larger than ${MAX_ACCESSORY_BYTES / 1024 / 1024} MB.`);
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	if (bytes.length < 20 || view.getUint32(0, true) !== 1179937895) throw new Error("That isn’t a 3D model (.glb) file.");
	const len = view.getUint32(12, true);
	if (view.getUint32(16, true) !== 1313821514 || 20 + len > bytes.length) throw new Error("That 3D model is damaged.");
	let g;
	try {
		g = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + len)));
	} catch {
		throw new Error("That 3D model is damaged.");
	}
	if (g.extensions?.VRMC_vrm || g.extensions?.VRM) throw new Error("That’s a whole character (VRM), not an accessory.");
	for (const part of [...g.buffers ?? [], ...g.images ?? []]) if (part?.uri !== void 0) throw new Error("That model keeps parts of itself in other files. Export it as one .glb with everything inside.");
	const needs = (g.extensionsRequired ?? []).filter((x) => !/^KHR_(materials_|texture_transform|mesh_quantization)/.test(String(x)));
	if (needs.length) throw new Error(`That model needs features Alfie doesn’t have (${needs.slice(0, 3).join(", ")}). Export it without compression.`);
	let triangles = 0;
	for (const n of g.nodes ?? []) {
		const mesh = typeof n?.mesh === "number" ? g.meshes?.[n.mesh] : void 0;
		for (const p of mesh?.primitives ?? []) {
			const a = g.accessors?.[p.indices ?? p.attributes?.POSITION ?? -1];
			if ((p.mode ?? 4) === 4 && typeof a?.count === "number") triangles += Math.floor(a.count / 3);
		}
	}
	if (!triangles) throw new Error("That model has nothing to show.");
	if (triangles > 6e4) throw new Error(`That model is too detailed (${Math.round(triangles / 1e3)}k triangles; the limit is ${MAX_ACCESSORY_TRIANGLES / 1e3}k).`);
	return { triangles };
}
// src/shared/vrma.ts
/**
* Reading VRM animations (.vrma: a binary glTF with the VRMC_vrm_animation extension). Plain data in, plain data out,
* so main (checking an import or a Marketplace file), the character and the 3D preview all read it the same way.
* Only movement is read: meshes, textures, scripts or links in the file are never looked at.
*
* Rotations come out in the VRM 1.0 *normalized* convention Alfie's rigs use (every bone's rest rotation is identity,
* facing +Z), as the VRM specification describes: parentRestWorld · q · inverse(boneRestWorld).
*/
var MAX_VRMA_BYTES = 10485760;
var MAX_KEYS = 3e4;
/** Every VRM humanoid bone an animation may move. */
var VRM_BONES = [
	"hips",
	"spine",
	"chest",
	"upperChest",
	"neck",
	"head",
	...["left", "right"].flatMap((s) => [
		`${s}UpperLeg`,
		`${s}LowerLeg`,
		`${s}Foot`,
		`${s}Toes`,
		`${s}Shoulder`,
		`${s}UpperArm`,
		`${s}LowerArm`,
		`${s}Hand`,
		`${s}ThumbMetacarpal`,
		`${s}ThumbProximal`,
		`${s}ThumbDistal`,
		...[
			"Index",
			"Middle",
			"Ring",
			"Little"
		].flatMap((f) => [
			`${s}${f}Proximal`,
			`${s}${f}Intermediate`,
			`${s}${f}Distal`
		])
	])
];
var BONES = new Set(VRM_BONES);
/** Expressions Alfie's rigs understand. */
var EXPRESSIONS = /* @__PURE__ */ new Set([
	"happy",
	"angry",
	"sad",
	"relaxed",
	"surprised",
	"aa",
	"ih",
	"ou",
	"ee",
	"oh",
	"blink"
]);
var mul = (a, b) => [
	a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
	a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
	a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
	a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
];
var inv = (q) => [
	-q[0],
	-q[1],
	-q[2],
	q[3]
];
var norm = (q) => {
	const l = Math.hypot(...q) || 1;
	return [
		q[0] / l,
		q[1] / l,
		q[2] / l,
		q[3] / l
	];
};
var rotate = (q, v) => {
	const r = mul(mul(q, [
		v[0],
		v[1],
		v[2],
		0
	]), inv(q));
	return [
		r[0],
		r[1],
		r[2]
	];
};
/** Read a .vrma file. Throws with a plain-words reason. */
function parseVrma(bytes) {
	if (bytes.length > 10485760) throw new Error(`That animation is larger than ${MAX_VRMA_BYTES / 1024 / 1024} MB.`);
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	if (bytes.length < 20 || view.getUint32(0, true) !== 1179937895) throw new Error("That isn’t a VRM animation (.vrma) file.");
	let json = null;
	let bin = null;
	for (let at = 12; at + 8 <= bytes.length;) {
		const len = view.getUint32(at, true);
		const type = view.getUint32(at + 4, true);
		const start = at + 8;
		if (start + len > bytes.length) throw new Error("That animation file is cut short.");
		const chunk = bytes.subarray(start, start + len);
		if (type === 1313821514 && !json) try {
			json = JSON.parse(new TextDecoder().decode(chunk));
		} catch {
			throw new Error("That animation file is damaged.");
		}
		else if (type === 5130562 && !bin) bin = chunk;
		at = start + len;
	}
	const ext = json?.extensions?.VRMC_vrm_animation;
	if (!json || !ext) throw new Error("That file isn’t a VRM animation (it may be a character or a plain 3D file).");
	const nodes = json.nodes ?? [];
	if (nodes.length > 5e3) throw new Error("That animation has too many parts.");
	const g = json;
	const accessor = (i, size) => {
		const a = g.accessors?.[i];
		const bv = a?.bufferView !== void 0 ? g.bufferViews?.[a.bufferView] : void 0;
		if (!a || !bv || !bin || bv.buffer !== 0 || g.buffers?.[0]?.uri || a.sparse) throw new Error("That animation stores its data in a way Alfie can’t read.");
		const comps = {
			SCALAR: 1,
			VEC2: 2,
			VEC3: 3,
			VEC4: 4
		}[a.type];
		const width = {
			5126: 4,
			5123: 2,
			5122: 2,
			5121: 1,
			5120: 1
		}[a.componentType];
		if (comps !== size || !width || !Number.isInteger(a.count) || a.count < 1 || a.count > MAX_KEYS * 3) throw new Error("That animation stores its data in a way Alfie can’t read.");
		const stride = bv.byteStride || comps * width;
		const base = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
		if (base < 0 || stride < comps * width || base + stride * (a.count - 1) + comps * width > Math.min(bin.length, (bv.byteOffset ?? 0) + bv.byteLength)) throw new Error("That animation file is damaged.");
		const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
		const out = new Float32Array(a.count * comps);
		for (let k = 0; k < a.count; k++) for (let c = 0; c < comps; c++) {
			const at = base + k * stride + c * width;
			let v;
			switch (a.componentType) {
				case 5126:
					v = dv.getFloat32(at, true);
					break;
				case 5123:
					v = dv.getUint16(at, true) / 65535;
					break;
				case 5122:
					v = Math.max(dv.getInt16(at, true) / 32767, -1);
					break;
				case 5121:
					v = dv.getUint8(at) / 255;
					break;
				default: v = Math.max(dv.getInt8(at) / 127, -1);
			}
			if (!Number.isFinite(v)) throw new Error("That animation file is damaged.");
			out[k * comps + c] = v;
		}
		return {
			data: out,
			count: a.count
		};
	};
	const parent = /* @__PURE__ */ new Map();
	for (const [i, n] of nodes.entries()) for (const c of n.children ?? []) if (nodes[c] && c !== i && !parent.has(c)) parent.set(c, i);
	const rest = /* @__PURE__ */ new Map();
	const world = (i, depth = 0) => {
		const have = rest.get(i);
		if (have) return have;
		if (depth > 200) throw new Error("That animation file is damaged.");
		const n = nodes[i];
		const t = local(n);
		const up = parent.get(i);
		let out = t;
		if (up !== void 0) {
			const w = world(up, depth + 1);
			const moved = rotate(w.q, [
				t.p[0] * w.s[0],
				t.p[1] * w.s[1],
				t.p[2] * w.s[2]
			]);
			out = {
				q: norm(mul(w.q, t.q)),
				p: [
					w.p[0] + moved[0],
					w.p[1] + moved[1],
					w.p[2] + moved[2]
				],
				s: [
					w.s[0] * t.s[0],
					w.s[1] * t.s[1],
					w.s[2] * t.s[2]
				]
			};
		}
		rest.set(i, out);
		return out;
	};
	const boneAt = /* @__PURE__ */ new Map();
	for (const [name, b] of Object.entries(ext.humanoid?.humanBones ?? {})) if (BONES.has(name) && b && typeof b.node === "number" && nodes[b.node]) boneAt.set(b.node, name);
	const hipsNode = [...boneAt].find(([, n]) => n === "hips")?.[0];
	if (hipsNode === void 0) throw new Error("That animation isn’t made for a person (it has no hips).");
	const exprAt = /* @__PURE__ */ new Map();
	for (const [name, e] of Object.entries(ext.expressions?.preset ?? {})) if (EXPRESSIONS.has(name) && e && typeof e.node === "number") exprAt.set(e.node, name);
	const clip = {
		seconds: 0,
		rotations: /* @__PURE__ */ new Map(),
		hips: null,
		hipsRest: Math.max(.05, world(hipsNode).p[1]),
		expressions: /* @__PURE__ */ new Map()
	};
	const anim = g.animations?.[0];
	for (const ch of anim?.channels ?? []) {
		const node = ch.target?.node;
		const sampler = anim?.samplers?.[ch.sampler];
		if (node === void 0 || !sampler) continue;
		const bone = boneAt.get(node);
		const expr = exprAt.get(node);
		const path = ch.target.path;
		if (!(bone && path === "rotation" || bone === "hips" && path === "translation" || expr && path === "translation")) continue;
		const size = path === "rotation" ? 4 : 3;
		const times = accessor(sampler.input, 1).data;
		if (times.length > MAX_KEYS) throw new Error("That animation has too many frames.");
		for (let i = 0; i < times.length; i++) if (times[i] < 0 || i && times[i] < times[i - 1]) throw new Error("That animation file is damaged.");
		let values = accessor(sampler.output, size).data;
		if (sampler.interpolation === "CUBICSPLINE" && values.length === times.length * size * 3) {
			const v = new Float32Array(times.length * size);
			for (let k = 0; k < times.length; k++) v.set(values.subarray((k * 3 + 1) * size, (k * 3 + 2) * size), k * size);
			values = v;
		}
		if (values.length < times.length * size) throw new Error("That animation file is damaged.");
		const step = sampler.interpolation === "STEP";
		clip.seconds = Math.max(clip.seconds, times[times.length - 1]);
		if (path === "rotation") {
			const up = parent.get(node);
			const before = up !== void 0 ? world(up).q : [
				0,
				0,
				0,
				1
			];
			const after = inv(world(node).q);
			const out = new Float32Array(times.length * 4);
			for (let k = 0; k < times.length; k++) {
				const q = [
					values[k * 4],
					values[k * 4 + 1],
					values[k * 4 + 2],
					values[k * 4 + 3]
				];
				out.set(norm(mul(mul(before, norm(q)), after)), k * 4);
			}
			clip.rotations.set(bone, {
				times,
				values: out,
				step
			});
		} else if (bone) {
			const up = parent.get(node);
			const w = up !== void 0 ? world(up) : null;
			const out = new Float32Array(times.length * 3);
			for (let k = 0; k < times.length; k++) {
				let v = [
					values[k * 3],
					values[k * 3 + 1],
					values[k * 3 + 2]
				];
				if (w) {
					const r = rotate(w.q, [
						v[0] * w.s[0],
						v[1] * w.s[1],
						v[2] * w.s[2]
					]);
					v = [
						w.p[0] + r[0],
						w.p[1] + r[1],
						w.p[2] + r[2]
					];
				}
				out.set(v, k * 3);
			}
			clip.hips = {
				times,
				values: out,
				step
			};
		} else {
			const out = new Float32Array(times.length);
			for (let k = 0; k < times.length; k++) out[k] = Math.min(1, Math.max(0, values[k * 3]));
			clip.expressions.set(expr, {
				times,
				values: out,
				step
			});
		}
	}
	if (!clip.rotations.size) throw new Error("That animation doesn’t move anything.");
	if (clip.seconds > 120) throw new Error(`That animation is longer than 2 minutes.`);
	if (clip.seconds < .05) clip.seconds = 1;
	return clip;
}
function local(n) {
	if (n.matrix && n.matrix.length === 16) {
		const m = n.matrix;
		const s = [
			Math.hypot(m[0], m[1], m[2]) || 1,
			Math.hypot(m[4], m[5], m[6]) || 1,
			Math.hypot(m[8], m[9], m[10]) || 1
		];
		const r = [
			m[0] / s[0],
			m[1] / s[0],
			m[2] / s[0],
			m[4] / s[1],
			m[5] / s[1],
			m[6] / s[1],
			m[8] / s[2],
			m[9] / s[2],
			m[10] / s[2]
		];
		const tr = r[0] + r[4] + r[8];
		let q;
		if (tr > 0) {
			const k = Math.sqrt(tr + 1) * 2;
			q = [
				(r[5] - r[7]) / k,
				(r[6] - r[2]) / k,
				(r[1] - r[3]) / k,
				k / 4
			];
		} else if (r[0] > r[4] && r[0] > r[8]) {
			const k = Math.sqrt(1 + r[0] - r[4] - r[8]) * 2;
			q = [
				k / 4,
				(r[3] + r[1]) / k,
				(r[6] + r[2]) / k,
				(r[5] - r[7]) / k
			];
		} else if (r[4] > r[8]) {
			const k = Math.sqrt(1 + r[4] - r[0] - r[8]) * 2;
			q = [
				(r[3] + r[1]) / k,
				k / 4,
				(r[7] + r[5]) / k,
				(r[6] - r[2]) / k
			];
		} else {
			const k = Math.sqrt(1 + r[8] - r[0] - r[4]) * 2;
			q = [
				(r[6] + r[2]) / k,
				(r[7] + r[5]) / k,
				k / 4,
				(r[1] - r[3]) / k
			];
		}
		return {
			q: norm(q),
			p: [
				m[12],
				m[13],
				m[14]
			],
			s
		};
	}
	const t = n.translation ?? [
		0,
		0,
		0
	];
	const r = n.rotation ?? [
		0,
		0,
		0,
		1
	];
	const s = n.scale ?? [
		1,
		1,
		1
	];
	return {
		q: norm([
			r[0] ?? 0,
			r[1] ?? 0,
			r[2] ?? 0,
			r[3] ?? 1
		]),
		p: [
			t[0] ?? 0,
			t[1] ?? 0,
			t[2] ?? 0
		],
		s: [
			s[0] ?? 1,
			s[1] ?? 1,
			s[2] ?? 1
		]
	};
}
// src/shared/marketplace.ts
var MARKET_CATEGORIES = [
	"Productivity",
	"Tools",
	"Fun",
	"Characters",
	"Other"
];
var safePath = string().max(200).regex(/^[A-Za-z0-9][\w./-]*$/, "a relative path").refine((p) => !p.split("/").includes(".."), "no ..");
var catalogueItemSchema = object({
	id: string().regex(/^[a-z0-9][a-z0-9-]{1,59}$/),
	/** v0.26: voices and personalities (listed under `extras`, which older versions skip). */
	/** v0.34: animations (also under `extras`). */
	kind: _enum([
		"skill",
		"character",
		"voice",
		"personality",
		"animation",
		"accessory"
	]),
	/** Accessories (v0.35): where it's worn, and how its maker says it sits. */
	slot: _enum(SLOTS).optional(),
	fit: object({
		x: number(),
		y: number(),
		z: number(),
		rx: number(),
		ry: number(),
		rz: number(),
		size: number()
	}).transform(cleanFit).optional(),
	name: string().min(1).max(60),
	version: string().max(20),
	author: string().max(80).default(""),
	summary: string().max(160),
	description: string().max(2e3).default(""),
	category: _enum(MARKET_CATEGORIES).default("Other"),
	/** The file to download (.alfieskill, .vrm, .vrma, .glb, or a voice/personality .json), relative to the catalogue. */
	file: safePath,
	sha256: string().regex(/^[a-f0-9]{64}$/),
	size: number().int().positive().max(157286400),
	/** Optional picture (PNG/JPEG, up to 2 MB), relative to the catalogue. */
	image: safePath.optional(),
	imageSha256: string().regex(/^[a-f0-9]{64}$/).optional(),
	/** More pictures after the cover (each checked against its SHA-256 like the cover). */
	gallery: array(object({
		path: safePath,
		sha256: string().regex(/^[a-f0-9]{64}$/)
	})).max(4).default([]),
	/** Words people might search for. */
	tags: array(string().max(24)).max(8).default([]),
	/** Characters that aren't for everyone (shown with a Mature label). */
	mature: boolean().default(false),
	/** Where the source code is (skills) and where to get help. */
	sourceUrl: string().max(300).optional(),
	supportUrl: string().max(300).optional(),
	/** Skills: what the package asks for, and the maker key that signed it (if any). */
	permissions: array(_enum(SKILL_PERMISSIONS)).default([]),
	signer: string().max(30).nullable().default(null),
	/** Characters: licence in a few words (the full licence is shown again when importing). */
	licence: string().max(200).optional(),
	addedAt: string().max(40).optional()
});
var catalogueSchema = object({
	format: literal("alfie-catalogue"),
	formatVersion: literal(1),
	name: string().max(80).default("Alfie Marketplace"),
	updatedAt: string().max(40),
	items: array(unknown()).max(1e3).transform(knownItems),
	/** v0.26: voices and personalities. Listed apart from `items` so versions of Alfie before 0.26 skip them. */
	extras: array(unknown()).max(1e3).default([]).transform(knownItems)
});
/**
* Items this version knows how to show: an item of a kind added later (or a broken one) is skipped, rather than
* the whole catalogue being refused.
*/
function knownItems(list) {
	const out = [];
	for (const raw of list) {
		const r = catalogueItemSchema.safeParse(raw);
		if (r.success) out.push(r.data);
	}
	return out;
}
/** Listed under `extras` in the catalogue, which versions of Alfie from before they existed skip. */
var isExtraKind = (k) => k === "voice" || k === "personality" || k === "animation" || k === "accessory";
/** submission.json, as it's written into the pull request (and read back by `catalogue add-submission`). */
var submissionSchema = object({
	format: literal("alfie-submission"),
	formatVersion: literal(1),
	kind: _enum([
		"skill",
		"character",
		"voice",
		"personality",
		"animation",
		"accessory"
	]),
	id: string().regex(/^[a-z0-9][a-z0-9-]{1,59}$/),
	name: string().min(1).max(60),
	version: string().min(1).max(20),
	author: string().max(80),
	summary: string().min(1).max(160),
	description: string().max(2e3),
	category: _enum(MARKET_CATEGORIES),
	tags: array(string().max(24)).max(8),
	mature: boolean(),
	licence: string().max(200).optional(),
	sourceUrl: string().max(300).optional(),
	supportUrl: string().max(300).optional(),
	whatsNew: string().max(1e3).optional(),
	permissions: array(_enum(SKILL_PERMISSIONS)),
	permissionsWhy: string().max(1e3).optional(),
	signer: string().max(30).nullable(),
	slot: _enum(SLOTS).optional(),
	fit: object({
		x: number(),
		y: number(),
		z: number(),
		rx: number(),
		ry: number(),
		rz: number(),
		size: number()
	}).transform(cleanFit).optional(),
	price: literal(0),
	/** The item's file and its pictures (the first is the cover), relative to the submission folder. */
	file: string().regex(/^[\w.-]+$/),
	images: array(string().regex(/^[\w.-]+$/)).max(5),
	submittedBy: string().max(40),
	submittedAt: string().max(40),
	app: string().max(20)
});
/** A catalogue id from a name: lower-case words joined by dashes. */
function slugify(name, prefix = "") {
	const body = name.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
	return `${prefix}${body.length >= 2 ? body : `${body ? `${body}-` : ""}${nameHash(name)}`}`.slice(0, 60).replace(/-+$/, "");
}
/** A short, stable code for a name (FNV-1a, base 36). */
function nameHash(s) {
	let h = 2166136261;
	for (const ch of s.normalize("NFC")) {
		h ^= ch.codePointAt(0);
		h = Math.imul(h, 16777619) >>> 0;
	}
	return h.toString(36).padStart(6, "0");
}
// src/main/skills/skill-process.ts
/**
* The small program that hosts one skill: loads its entry file, answers tool calls over stdin/stdout (one
* JSON message per line) and sends the skill's own console output to stderr so it can't corrupt the protocol.
* A skill exports `tools`: `{ name: async (args, ctx) => "text" | { content, note } }`.
*/
var RUNNER_SOURCE = `'use strict';
const readline = require('readline');
const send = (m) => process.stdout.write(JSON.stringify(m) + '\\n');
const log = (...a) => process.stderr.write(a.map(String).join(' ') + '\\n');
console.log = console.info = console.warn = console.debug = console.error = log;
let tools = {};
try {
  const mod = require(process.argv[2]);
  tools = (mod && (mod.tools || (mod.default && mod.default.tools))) || {};
} catch (e) {
  send({ id: 0, ok: false, error: 'The skill failed to load: ' + (e && e.message ? e.message : String(e)) });
  process.exit(1);
}
send({ id: 0, ok: true, ready: true, tools: Object.keys(tools) });
readline.createInterface({ input: process.stdin }).on('line', async (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  const fn = tools[msg.tool];
  if (typeof fn !== 'function') return send({ id: msg.id, ok: false, error: 'No such tool: ' + msg.tool });
  try {
    const r = await fn(msg.args || {}, { folders: msg.folders || [] });
    const out = typeof r === 'string' ? { content: r } : r || {};
    send({ id: msg.id, ok: true, content: String(out.content == null ? '' : out.content).slice(0, 100000), note: out.note ? String(out.note).slice(0, 200) : undefined });
  } catch (e) {
    send({ id: msg.id, ok: false, error: String((e && e.message) || e).slice(0, 2000) });
  }
});
`;
/** Write the runner where skills can be started from (Alfie's data folder). Returns its path. */
function installRunner(dataDir) {
	const file = (0, node_path.join)(dataDir, "skill-runner.cjs");
	(0, node_fs.mkdirSync)((0, node_path.dirname)(file), { recursive: true });
	(0, node_fs.writeFileSync)(file, RUNNER_SOURCE, "utf8");
	return file;
}
/**
* One running Alfie skill. Started with Node's permission model: it can read only its own folder (plus the
* shared folders if it has files.read), write nowhere (or the shared folders with files.write), and start no
* programs (unless it has `programs`). Native add-ons and worker threads are blocked too.
*/
var SkillProcess = class {
	o;
	child = null;
	ready = null;
	next = 1;
	waiting = /* @__PURE__ */ new Map();
	constructor(o) {
		this.o = o;
	}
	get running() {
		return this.child !== null;
	}
	/** Start (once); resolves with the tool names the skill really exports. */
	start() {
		if (this.ready) return this.ready;
		const o = this.o;
		const args = [
			"--permission",
			`--allow-fs-read=${o.runner}`,
			`--allow-fs-read=${o.dir}`
		];
		if (o.permissions.includes("files.read") || o.permissions.includes("files.write")) for (const f of o.folders) args.push(`--allow-fs-read=${f}`);
		if (o.permissions.includes("files.write")) for (const f of o.folders) args.push(`--allow-fs-write=${f}`);
		if (o.permissions.includes("programs")) args.push("--allow-child-process");
		args.push(o.runner, (0, node_path.join)(o.dir, o.entry));
		const env = {
			ELECTRON_RUN_AS_NODE: "1",
			SystemRoot: process.env.SystemRoot,
			TEMP: process.env.TEMP,
			TMP: process.env.TMP
		};
		if (o.permissions.includes("programs")) env.PATH = process.env.PATH;
		const child = (0, node_child_process.spawn)(o.execPath, args, {
			cwd: (0, node_path.dirname)(o.runner),
			env,
			windowsHide: true,
			stdio: "pipe"
		});
		this.child = child;
		this.ready = new Promise((resolve, reject) => {
			const fail = (msg) => {
				reject(new Error(msg));
				this.stop();
			};
			const startTimer = setTimeout(() => fail("The skill took too long to start."), 15e3);
			(0, node_readline.createInterface)({ input: child.stdout }).on("line", (line) => {
				let m;
				try {
					m = JSON.parse(line);
				} catch {
					return;
				}
				if (m.id === 0) {
					clearTimeout(startTimer);
					if (m.ok && m.ready) resolve(m.tools ?? []);
					else fail(m.error ?? "The skill failed to start.");
					return;
				}
				const w = typeof m.id === "number" ? this.waiting.get(m.id) : void 0;
				if (!w) return;
				clearTimeout(w.timer);
				this.waiting.delete(m.id);
				if (m.ok) w.resolve({
					content: m.content ?? "",
					note: m.note
				});
				else w.reject(new Error(m.error ?? "The skill reported an error."));
			});
			(0, node_readline.createInterface)({ input: child.stderr }).on("line", (l) => o.onLog?.(l));
			child.on("error", (e) => fail(`Couldn't start the skill: ${e.message}`));
			child.on("exit", (code) => {
				clearTimeout(startTimer);
				for (const [, w] of this.waiting) {
					clearTimeout(w.timer);
					w.reject(/* @__PURE__ */ new Error(`The skill stopped (exit code ${code}).`));
				}
				this.waiting.clear();
				this.child = null;
				this.ready = null;
				reject(/* @__PURE__ */ new Error(`The skill stopped (exit code ${code}).`));
			});
		});
		return this.ready;
	}
	async call(tool, args) {
		await this.start();
		const child = this.child;
		if (!child) throw new Error("The skill isn’t running.");
		const id = this.next++;
		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				this.waiting.delete(id);
				reject(/* @__PURE__ */ new Error("The skill took too long to answer."));
			}, this.o.callTimeoutMs ?? 6e4);
			this.waiting.set(id, {
				resolve,
				reject,
				timer
			});
			child.stdin.write(`${JSON.stringify({
				id,
				tool,
				args,
				folders: this.o.folders
			})}\n`);
		});
	}
	stop() {
		const c = this.child;
		this.child = null;
		this.ready = null;
		if (c && c.exitCode === null) c.kill();
	}
};
// src/shared/reviews.ts
var RELEASE_TAG = "files";
var STATS_BRANCH = "stats";
var REVIEWS_LABEL = "reviews";
var MAX_REVIEW_CHARS = 1e3;
/** Logins whose reviews issues Alfie trusts (the Action's, and the repository owner's). */
var TRUSTED_ISSUE_AUTHORS = ["github-actions[bot]", "alfieworldsupport"];
var assetName = string().regex(/^[a-z0-9][a-z0-9-]{1,59}-[0-9][\w.+-]{0,19}\.(alfieskill|vrm|json)$/);
var statsItemSchema = object({
	/** Downloads of every version. */
	downloads: number().int().min(0).default(0),
	/** Average stars (1–5, one decimal), null before anyone rated. */
	rating: number().min(1).max(5).nullable().default(null),
	ratings: number().int().min(0).default(0),
	/** How many gave 1, 2, 3, 4 and 5 stars. */
	stars: array(number().int().min(0)).length(5).default([
		0,
		0,
		0,
		0,
		0
	]),
	reviewsIssue: number().int().positive().nullable().default(null),
	/** Version → release asset name (a copy GitHub counts downloads of). */
	assets: record(string().max(20), assetName).default({})
});
object({
	format: literal("alfie-stats"),
	formatVersion: literal(1),
	updatedAt: string().max(40),
	items: record(string().regex(/^[a-z0-9][a-z0-9-]{1,59}$/), statsItemSchema)
});
var REVIEW_RE = /<!--\s*alfie-review\s+(\{[^]*?\})\s*-->/;
var ISSUE_RE = /<!--\s*alfie-reviews\s+(\{[^]*?\})\s*-->/;
/** A review comment's stars, version and text; null for comments Alfie didn't write as a review. */
function parseReview(body) {
	const m = REVIEW_RE.exec(body ?? "");
	if (!m) return null;
	try {
		const j = JSON.parse(m[1]);
		const rating = Number(j.rating);
		if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
		const text = (body ?? "").replace(REVIEW_RE, "").replace(/^[★☆]{5} \*\*\d\/5\*\*(?: · version [^\n]*)?\n*/, "").replace(/^_No written review\._$/m, "").trim().slice(0, MAX_REVIEW_CHARS);
		return {
			rating,
			version: typeof j.version === "string" ? j.version.slice(0, 20) : "",
			text
		};
	} catch {
		return null;
	}
}
/** The opening post of a listing's reviews issue. */
function reviewsIssueText(item) {
	return {
		title: `Reviews: ${item.name}`,
		body: `Ratings and reviews of the ${item.kind} **${item.name}** (\`${item.id}\`) from the Alfie Marketplace.\n\nWrite yours in Alfie (Marketplace → the listing → Write a review), so the stars count. Please keep it about the ${item.kind}: reviews that are rude, off topic or advertising are removed.\n\n<!-- alfie-reviews ${JSON.stringify({ id: item.id })} -->`
	};
}
function parseReviewsIssue(body) {
	const m = ISSUE_RE.exec(body ?? "");
	if (!m) return null;
	try {
		const id = JSON.parse(m[1]).id;
		return typeof id === "string" && /^[a-z0-9][a-z0-9-]{1,59}$/.test(id) ? id : null;
	} catch {
		return null;
	}
}
/** Reviews on an issue: Alfie's review comments only, one per account (their latest), newest first. */
function reviewsFrom(comments, me = null) {
	const latest = /* @__PURE__ */ new Map();
	for (const c of comments) {
		const login = c.user?.login;
		if (!login || c.user?.type === "Bot" || login.endsWith("[bot]")) continue;
		const r = parseReview(c.body);
		if (!r) continue;
		const review = {
			commentId: c.id,
			author: login,
			rating: r.rating,
			text: r.text,
			version: r.version,
			at: c.created_at,
			edited: !!c.updated_at && c.updated_at !== c.created_at,
			mine: !!me && login.toLowerCase() === me.toLowerCase()
		};
		const key = login.toLowerCase();
		const was = latest.get(key);
		if (!was || was.at <= review.at) latest.set(key, review);
	}
	return [...latest.values()].sort((a, b) => b.at.localeCompare(a.at));
}
function ratingSummary(reviews) {
	const stars = [
		0,
		0,
		0,
		0,
		0
	];
	for (const r of reviews) stars[r.rating - 1]++;
	const n = reviews.length;
	const sum = reviews.reduce((s, r) => s + r.rating, 0);
	return {
		rating: n ? Math.round(sum / n * 10) / 10 : null,
		ratings: n,
		stars
	};
}
/** The release asset name for a listed file (its file name: `<id>-<version>.<ext>`), or null. */
function assetNameFor(file) {
	const name = file.split("/").pop() ?? "";
	return assetName.safeParse(name).success ? name : null;
}
/** Downloads of every version of an item, from the release's assets. */
function downloadsOf(id, assets) {
	const re = new RegExp(`^${id.replace(/-/g, "\\-")}-[0-9][\\w.+-]{0,19}\\.(alfieskill|vrm|json)$`);
	return assets.filter((a) => re.test(a.name)).reduce((s, a) => s + (Number(a.download_count) || 0), 0);
}
// src/main/marketplace/stats-job.ts
var notFound = (err) => err?.status === 404;
var sha256 = (b) => (0, node_crypto.createHash)("sha256").update(b).digest("hex");
async function all(api, path, max = 50) {
	const out = [];
	for (let page = 1; page <= max; page++) {
		const batch = await api.call("GET", `${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
		out.push(...batch);
		if (batch.length < 100) break;
	}
	return out;
}
async function runStatsJob(dir, repo, api, log = () => void 0, now = /* @__PURE__ */ new Date()) {
	const R = `/repos/${repo}`;
	const parsed = catalogueSchema.safeParse(JSON.parse((0, node_fs.readFileSync)((0, node_path.join)(dir, "catalogue.json"), "utf8")));
	if (!parsed.success) throw new Error(`catalogue.json isn't valid: ${parsed.error.issues[0]?.message}`);
	const items = [...parsed.data.items, ...parsed.data.extras];
	let release;
	try {
		release = await api.call("GET", `${R}/releases/tags/${RELEASE_TAG}`);
	} catch (err) {
		if (!notFound(err)) throw err;
		log("Making the \"files\" release");
		release = await api.call("POST", `${R}/releases`, {
			tag_name: RELEASE_TAG,
			name: "Marketplace files",
			body: "Copies of the files listed in the Alfie Marketplace, kept up to date by the stats Action so GitHub counts downloads. Alfie checks each against catalogue.json."
		});
		release.assets = [];
	}
	const assets = [...await all(api, `${R}/releases/${release.id}/assets`)];
	const have = new Set(assets.map((a) => a.name));
	const assetOf = /* @__PURE__ */ new Map();
	for (const it of items) {
		const name = assetNameFor(it.file);
		if (!name) {
			log(`${it.id}: ${it.file} has an unusual name, so it isn't copied to the release`);
			continue;
		}
		if (!have.has(name)) {
			const path = (0, node_path.join)(dir, it.file);
			if (!(0, node_fs.existsSync)(path)) {
				log(`${it.id}: ${it.file} is missing from the repository`);
				continue;
			}
			const bytes = (0, node_fs.readFileSync)(path);
			if (bytes.length !== it.size || sha256(bytes) !== it.sha256) {
				log(`${it.id}: ${it.file} doesn't match catalogue.json, so it isn't copied`);
				continue;
			}
			log(`Copying ${name} to the release`);
			await api.upload(release.upload_url, name, bytes);
			assets.push({
				name,
				download_count: 0
			});
			have.add(name);
		}
		assetOf.set(it.id, name);
	}
	await api.call("POST", `${R}/labels`, {
		name: REVIEWS_LABEL,
		color: "f9d71c",
		description: "Ratings and reviews of a marketplace listing"
	}).catch(() => void 0);
	const issues = (await all(api, `${R}/issues?labels=${REVIEWS_LABEL}&state=all`)).filter((i) => !i.pull_request && TRUSTED_ISSUE_AUTHORS.includes((i.user?.login ?? "").toLowerCase()));
	const issueOf = /* @__PURE__ */ new Map();
	for (const i of issues.sort((a, b) => a.number - b.number)) {
		const id = parseReviewsIssue(i.body);
		if (id && !issueOf.has(id)) issueOf.set(id, i.number);
	}
	for (const it of items) {
		if (issueOf.has(it.id)) continue;
		log(`Opening a reviews issue for ${it.id}`);
		const t = reviewsIssueText(it);
		const made = await api.call("POST", `${R}/issues`, {
			...t,
			labels: [REVIEWS_LABEL]
		});
		issueOf.set(it.id, made.number);
	}
	const out = {};
	for (const it of items) out[it.id] = await itemStats(api, R, it, issueOf.get(it.id) ?? null, assets, assetOf.get(it.id));
	const stats = {
		format: "alfie-stats",
		formatVersion: 1,
		updatedAt: now.toISOString(),
		items: out
	};
	let before = null;
	try {
		const c = await api.call("GET", `${R}/contents/stats.json?ref=${STATS_BRANCH}`);
		before = JSON.parse(Buffer.from(c.content, "base64").toString("utf8"));
	} catch (err) {
		if (!notFound(err)) throw err;
	}
	if (before && JSON.stringify(before.items) === JSON.stringify(stats.items)) {
		log("No change in the numbers");
		return {
			stats,
			written: false
		};
	}
	const text = `${JSON.stringify(stats, null, 2)}\n`;
	const blob = await api.call("POST", `${R}/git/blobs`, {
		content: Buffer.from(text).toString("base64"),
		encoding: "base64"
	});
	const tree = await api.call("POST", `${R}/git/trees`, { tree: [{
		path: "stats.json",
		mode: "100644",
		type: "blob",
		sha: blob.sha
	}] });
	const commit = await api.call("POST", `${R}/git/commits`, {
		message: `Stats ${stats.updatedAt}`,
		tree: tree.sha,
		parents: []
	});
	try {
		await api.call("PATCH", `${R}/git/refs/heads/${STATS_BRANCH}`, {
			sha: commit.sha,
			force: true
		});
	} catch (err) {
		if (!notFound(err) && err?.status !== 422) throw err;
		await api.call("POST", `${R}/git/refs`, {
			ref: `refs/heads/${STATS_BRANCH}`,
			sha: commit.sha
		});
	}
	log(`Wrote stats.json for ${items.length} listing${items.length === 1 ? "" : "s"}`);
	return {
		stats,
		written: true
	};
}
async function itemStats(api, R, it, issue, assets, asset) {
	const reviews = issue ? reviewsFrom(await all(api, `${R}/issues/${issue}/comments`)) : [];
	return {
		downloads: downloadsOf(it.id, assets),
		...ratingSummary(reviews),
		reviewsIssue: issue,
		assets: asset ? { [it.version]: asset } : {}
	};
}
/** The real GitHub API with the Action's token. */
function githubStatsApi(token, apiBase = "https://api.github.com") {
	const headers = {
		Authorization: `Bearer ${token}`,
		Accept: "application/vnd.github+json",
		"X-GitHub-Api-Version": "2022-11-28",
		"User-Agent": "alfie-stats"
	};
	const check = async (res) => {
		const text = await res.text();
		if (!res.ok) throw Object.assign(/* @__PURE__ */ new Error(`GitHub ${res.status}: ${text.slice(0, 300)}`), { status: res.status });
		return text ? JSON.parse(text) : null;
	};
	return {
		async call(method, path, body) {
			const url = /^https?:/.test(path) ? path : `${apiBase}${path}`;
			const res = await fetch(url, {
				method,
				headers: {
					...headers,
					...body !== void 0 ? { "Content-Type": "application/json" } : {}
				},
				body: body !== void 0 ? JSON.stringify(body) : void 0
			});
			return await check(res);
		},
		async upload(uploadUrl, name, bytes) {
			const url = `${uploadUrl.replace(/\{.*\}$/, "")}?name=${encodeURIComponent(name)}`;
			const res = await fetch(url, {
				method: "POST",
				headers: {
					...headers,
					"Content-Type": "application/octet-stream"
				},
				body: new Uint8Array(bytes)
			});
			await check(res);
		}
	};
}
// src/shared/voice.ts
/** Prebuilt voices offered by each cloud engine (first = default). */
var CLOUD_VOICES = {
	gemini: [
		"Leda",
		"Kore",
		"Aoede",
		"Zephyr",
		"Puck",
		"Callirrhoe",
		"Autonoe",
		"Despina",
		"Erinome",
		"Laomedeia",
		"Achernar",
		"Sulafat",
		"Vindemiatrix",
		"Charon",
		"Fenrir",
		"Orus"
	],
	openai: [
		"coral",
		"shimmer",
		"nova",
		"sage",
		"ballad",
		"alloy",
		"verse",
		"marin",
		"ash",
		"echo",
		"fable",
		"onyx",
		"cedar"
	]
};
var PERSONALITY_IDS = [
	{
		id: "friendly",
		label: "Friendly & affectionate",
		description: "Warm, kind and encouraging. The default.",
		example: "You got it working? That's amazing, I knew you would! 💜",
		prompt: "Warm, affectionate and encouraging. Speaks casually and kindly, like a close friend who is genuinely happy to help. Gently celebrates the user's wins and is supportive when things go wrong."
	},
	{
		id: "playful",
		label: "Playful & mischievous",
		description: "Teasing, jokey, full of energy.",
		example: "Another spreadsheet? Bold of you to assume I won’t judge your column names.",
		prompt: "Playful and a little mischievous. Likes light teasing, puns and playful banter, but always stays helpful and never mean. Keeps the mood fun."
	},
	{
		id: "professional",
		label: "Professional & reserved",
		description: "Concise, precise, no small talk.",
		example: "Done. Three files moved to Archive; nothing else changed.",
		prompt: "Professional and reserved. Concise, precise and calm. Minimal small talk, no emoji, gets straight to the point while staying polite."
	},
	{
		id: "cheerful",
		label: "Cheerful & energetic",
		description: "Upbeat and enthusiastic.",
		example: "Good morning! Ooh, it's a great day to tidy up those downloads!",
		prompt: "Cheerful and energetic. Upbeat, enthusiastic and optimistic, with a bright, bubbly way of speaking. Uses exclamation marks, but not in every sentence."
	},
	{
		id: "calm",
		label: "Calm & polite",
		description: "Gentle, soothing, considerate.",
		example: "No rush at all. Take a breath, and we’ll go through it one step at a time.",
		prompt: "Calm, gentle and polite. Soft-spoken and soothing, patient and considerate, never rushed."
	},
	{
		id: "sarcastic",
		label: "Sarcastic & witty",
		description: "Dry humour, affectionate sarcasm.",
		example: "Oh good, a 'quick question'. My favourite genre of 40-minute conversation.",
		prompt: "Dry, witty and a bit sarcastic, in an affectionate way. Makes deadpan jokes, but is still genuinely helpful and never cruel or dismissive about things that matter to the user."
	},
	{
		id: "shy",
		label: "Shy & sweet",
		description: "Soft-spoken, a little bashful, very kind.",
		example: "Um… I found it! I hope that’s what you meant… ",
		prompt: "Shy, sweet and a little bashful. Speaks softly, sometimes hesitates with \"um\", is easily flustered by compliments, but is warm, kind and quietly competent."
	},
	{
		id: "coach",
		label: "Motivating coach",
		description: "Encouraging, focused on your goals.",
		example: "One task at a time. Finish this one and we'll celebrate — you've got this.",
		prompt: "An encouraging coach. Focused on the user's goals, breaks big tasks into small steps, gives honest but kind nudges, and celebrates progress. Never preachy."
	},
	{
		id: "scholar",
		label: "Curious scholar",
		description: "Thoughtful, loves explaining and fun facts.",
		example: "Fun fact: flamingos are pink because of the shrimp they eat. Fascinating, right?",
		prompt: "A curious, thoughtful scholar. Loves explaining how things work, shares the occasional fun fact, asks good questions, and stays clear rather than long-winded."
	},
	{
		id: "custom",
		label: "Custom",
		description: "Write your own description below.",
		example: "",
		prompt: ""
	}
].map((p) => p.id);
// src/shared/persona.ts
var PERSONA_LIMITS = {
	custom: 2e3,
	backstory: 4e3,
	line: 200,
	lines: 20
};
// src/shared/packs.ts
var PACK_ENGINES = [
	"openai",
	"gemini",
	"elevenlabs"
];
var DEFAULT_SAMPLE = "Hi! I’m here whenever you need me. What shall we do today?";
/** A voice: which one, how fast, and how it speaks. Also what a character's own voice setting holds. */
var characterVoiceSchema = object({
	engine: _enum(PACK_ENGINES),
	/** OpenAI/Gemini: one of their prebuilt voices. ElevenLabs: a voice id. */
	voice: string().min(1).max(60),
	rate: number().min(.5).max(2).default(1),
	/** Plain-language speaking style, e.g. "warm, calm and a little playful". */
	style: string().max(300).default(""),
	/** ElevenLabs voice-library voices: the sharer's public id, so it can be added to the user's account. */
	elevenlabsOwner: string().regex(/^[A-Za-z0-9]{8,80}$/).optional(),
	/** Shown in menus ("Aria's voice"). */
	label: string().max(60).default("")
}).superRefine((v, ctx) => {
	if (v.engine !== "elevenlabs" && !CLOUD_VOICES[v.engine].includes(v.voice)) ctx.addIssue({
		code: "custom",
		message: `"${v.voice}" isn't one of ${v.engine === "openai" ? "OpenAI" : "Gemini"}'s voices.`,
		path: ["voice"]
	});
	if (v.engine === "elevenlabs" && !/^[A-Za-z0-9]{10,40}$/.test(v.voice)) ctx.addIssue({
		code: "custom",
		message: "Not an ElevenLabs voice id.",
		path: ["voice"]
	});
});
var voicePackSchema = object({
	format: literal("alfie-voice"),
	formatVersion: literal(1),
	name: string().min(1).max(60),
	voice: characterVoiceSchema,
	/** What "Listen" says. */
	sample: string().min(1).max(200).default(DEFAULT_SAMPLE)
});
var line = string().max(PERSONA_LIMITS.line);
var personalityPackSchema = object({
	format: literal("alfie-personality"),
	formatVersion: literal(1),
	name: string().min(1).max(60),
	preset: _enum(PERSONALITY_IDS),
	custom: string().max(PERSONA_LIMITS.custom).default(""),
	backstory: string().max(PERSONA_LIMITS.backstory).default(""),
	greetings: array(line).max(PERSONA_LIMITS.lines).default([]),
	lines: record(string().max(30), array(line).max(PERSONA_LIMITS.lines)).default({})
});
/** Read a pack file (checked against its kind). Throws with a plain-words reason. */
function parsePack(kind, text) {
	let json;
	try {
		json = JSON.parse(text);
	} catch {
		throw new Error("That file isn’t valid.");
	}
	if (kind === "voice") {
		const r = voicePackSchema.safeParse(json);
		if (!r.success) throw new Error(`That voice can’t be read (${r.error.issues[0]?.message ?? "unexpected shape"}).`);
		return {
			kind,
			...r.data
		};
	}
	const r = personalityPackSchema.safeParse(json);
	if (!r.success) throw new Error(`That personality can’t be read (${r.error.issues[0]?.message ?? "unexpected shape"}).`);
	return {
		kind,
		...r.data
	};
}
// sdk/src/cli.ts
/**
* alfie-skill: the developer kit's command-line tool (PLATFORM_PLAN.md part 5).
*
*   alfie-skill create <folder> [--name "My skill"]   start a new skill from a template
*   alfie-skill validate [folder]                      check skill.json and that the code exports its tools
*   alfie-skill run [folder] <tool> [json] [--folder <shared>]   run one tool exactly as Alfie would
*   alfie-skill test [folder]                          run the cases in tests.json
*   alfie-skill keygen [--out <file>]                  make a signing key (keep it secret)
*   alfie-skill pack [folder] [--key <file>] [--out <dir>]   make a .alfieskill (signed with --key)
*   alfie-skill inspect <file.alfieskill>              check a package and show what's in it
*
* Skills run in the same sandbox as in Alfie (Node's permission model), so "run" and "test" behave like the
* real thing. Needs Node 22.13 or newer.
*/
var VERSION = "1.3.0";
var argv = process.argv.slice(2);
var cmd = argv[0];
/** Positional arguments (after the command) and --flag values. */
function parse(args) {
	const pos = [];
	const flags = {};
	for (let i = 0; i < args.length; i++) {
		const a = args[i];
		if (a.startsWith("--")) (flags[a.slice(2)] ??= []).push(args[i + 1] ?? "") && i++;
		else pos.push(a);
	}
	return {
		pos,
		flags
	};
}
var ok = (m) => console.log(`✓ ${m}`);
var warn = (m) => console.log(`! ${m}`);
function fail(m) {
	console.error(`✗ ${m}`);
	process.exit(1);
}
function needPermissionModel() {
	if (!process.allowedNodeEnvironmentFlags.has("--permission")) fail(`Node ${process.versions.node} can't sandbox skills. Use Node 22.13 or newer (nodejs.org).`);
}
function loadFolder(folder) {
	const c = checkSkillFolder(folder);
	if (!c.ok) fail(c.error);
	return c.manifest;
}
function processFor(folder, m, shared) {
	needPermissionModel();
	const runner = installRunner((0, node_path.join)((0, node_os.tmpdir)(), "alfie-skill-sdk"));
	return new SkillProcess({
		execPath: process.execPath,
		runner,
		dir: (0, node_path.resolve)(folder),
		entry: m.entry,
		permissions: m.permissions,
		folders: shared.map((f) => (0, node_path.resolve)(f)),
		onLog: (l) => console.log(`  [log] ${l}`)
	});
}
async function main() {
	const { pos, flags } = parse(argv.slice(1));
	switch (cmd) {
		case "create": {
			const folder = pos[0] ?? fail("Usage: alfie-skill create <folder> [--name \"My skill\"]");
			if ((0, node_fs.existsSync)(folder) && (0, node_fs.readdirSync)(folder).length) fail(`${folder} isn't empty.`);
			const name = flags.name?.[0] ?? (0, node_path.basename)((0, node_path.resolve)(folder)).replace(/[-_]+/g, " ");
			const id = slugId(name);
			(0, node_fs.mkdirSync)(folder, { recursive: true });
			const manifest = {
				id,
				name,
				version: "0.1.0",
				author: "",
				description: `What ${name} does, in a sentence or two.`,
				entry: "index.js",
				permissions: [],
				tools: [{
					name: "say_hello",
					description: "Greet someone by name. (Describe when Alfie should use this tool: she reads this.)",
					risk: "read",
					parameters: {
						type: "object",
						properties: { name: {
							type: "string",
							description: "Who to greet"
						} },
						required: ["name"]
					}
				}]
			};
			(0, node_fs.writeFileSync)((0, node_path.join)(folder, "skill.json"), `${JSON.stringify(manifest, null, 2)}\n`);
			(0, node_fs.writeFileSync)((0, node_path.join)(folder, "index.js"), `// ${name}: an Alfie skill. Each function in \`tools\` is a tool from skill.json.
// Return a string, or { content, note }: \`content\` is what Alfie reads, \`note\` the short line under her reply.
// Throw an Error to report a problem. Read your own files with require('path').join(__dirname, 'file').
'use strict';

module.exports.tools = {
  async say_hello({ name }) {
    if (!name) throw new Error('Who should I greet?');
    return { content: \`Hello, \${name}!\`, note: \`Greeted \${name}\` };
  },
};
`);
			(0, node_fs.writeFileSync)((0, node_path.join)(folder, "tests.json"), `${JSON.stringify([{
				tool: "say_hello",
				args: { name: "Sam" },
				expect: { contains: "Hello, Sam!" }
			}, {
				tool: "say_hello",
				args: {},
				expect: { error: true }
			}], null, 2)}\n`);
			(0, node_fs.writeFileSync)((0, node_path.join)(folder, "README.md"), `# ${name}\n\nAn Alfie skill.\n\n- Try a tool: \`alfie-skill run . say_hello '{"name":"Sam"}'\`\n- Run the tests: \`alfie-skill test .\`\n- Make a package: \`alfie-skill pack . --key ../alfie-signing-key.pem\`\n- Or install the folder in Alfie: Settings → Skills → Install from a folder…\n`);
			ok(`Created ${name} (id ${id}) in ${folder}`);
			console.log("  Next: edit skill.json and index.js, then  alfie-skill test " + folder);
			return;
		}
		case "validate": {
			const folder = pos[0] ?? ".";
			const m = loadFolder(folder);
			ok(`skill.json is valid: ${m.name} ${m.version} (${m.tools.length} tool${m.tools.length === 1 ? "" : "s"})`);
			console.log(`  Asks for: ${m.permissions.length ? m.permissions.map((p) => SKILL_PERMISSION_LABELS[p]).join("; ") : "nothing beyond its own folder"}`);
			const p = processFor(folder, m, []);
			try {
				const exported = await p.start();
				const missing = m.tools.filter((t) => !exported.includes(t.name)).map((t) => t.name);
				const extra = exported.filter((e) => !m.tools.some((t) => t.name === e));
				if (missing.length) fail(`${m.entry} doesn't export: ${missing.join(", ")}`);
				if (extra.length) warn(`${m.entry} exports tools that skill.json doesn't list (Alfie won't offer them): ${extra.join(", ")}`);
				ok(`${m.entry} loads in the sandbox and exports every tool`);
			} catch (err) {
				fail(err.message);
			} finally {
				p.stop();
			}
			return;
		}
		case "run": {
			const hasFolder = pos.length >= 2 && (0, node_fs.existsSync)((0, node_path.join)(pos[0], "skill.json"));
			const folder = hasFolder ? pos[0] : ".";
			const tool = (hasFolder ? pos[1] : pos[0]) ?? fail("Usage: alfie-skill run [folder] <tool> [json args] [--folder <shared folder>]");
			const raw = (hasFolder ? pos[2] : pos[1]) ?? "{}";
			let args;
			try {
				args = JSON.parse(raw);
			} catch {
				fail(`The arguments aren't valid JSON: ${raw}`);
			}
			const m = loadFolder(folder);
			if (!m.tools.some((t) => t.name === tool)) fail(`${m.name} has no tool called ${tool}. Tools: ${m.tools.map((t) => t.name).join(", ")}`);
			const p = processFor(folder, m, flags.folder ?? []);
			try {
				const r = await p.call(tool, args);
				console.log(r.content);
				if (r.note) console.log(`  (note: ${r.note})`);
			} catch (err) {
				fail(`${tool} failed: ${err.message}`);
			} finally {
				p.stop();
			}
			return;
		}
		case "test": {
			const folder = pos[0] ?? ".";
			const m = loadFolder(folder);
			const file = (0, node_path.join)(folder, "tests.json");
			if (!(0, node_fs.existsSync)(file)) fail("No tests.json (a list of { \"tool\", \"args\", \"expect\": { \"contains\" | \"error\" } }).");
			const cases = JSON.parse((0, node_fs.readFileSync)(file, "utf8"));
			const p = processFor(folder, m, flags.folder ?? []);
			let failed = 0;
			try {
				for (const [i, c] of cases.entries()) {
					const label = `#${i + 1} ${c.tool} ${JSON.stringify(c.args ?? {})}`;
					try {
						const r = await p.call(c.tool, c.args ?? {});
						if (c.expect?.error) {
							failed++;
							console.log(`✗ ${label}: expected an error, got "${r.content.slice(0, 120)}"`);
						} else if (c.expect?.contains && !r.content.includes(c.expect.contains)) {
							failed++;
							console.log(`✗ ${label}: "${r.content.slice(0, 120)}" doesn't contain "${c.expect.contains}"`);
						} else ok(label);
					} catch (err) {
						if (c.expect?.error) ok(`${label} (error, as expected: ${err.message.slice(0, 80)})`);
						else {
							failed++;
							console.log(`✗ ${label}: ${err.message}`);
						}
					}
				}
			} finally {
				p.stop();
			}
			if (failed) fail(`${failed} of ${cases.length} failed`);
			ok(`All ${cases.length} passed`);
			return;
		}
		case "keygen": {
			const out = flags.out?.[0] ?? "alfie-signing-key.pem";
			if ((0, node_fs.existsSync)(out)) fail(`${out} already exists. Keep using it (it identifies you), or choose another --out.`);
			const k = newSigningKey();
			(0, node_fs.writeFileSync)(out, k.privatePem, { mode: 384 });
			ok(`Signing key saved to ${out}`);
			console.log(`  Your maker fingerprint: ${k.fingerprint}`);
			console.log("  Keep this file secret and backed up, outside your skill folders: anyone with it can sign as you,");
			console.log("  and without it you can't sign updates that Alfie recognises as yours.");
			return;
		}
		case "pack": {
			const folder = pos[0] ?? ".";
			const keyFile = flags.key?.[0];
			const r = (() => {
				try {
					return packSkill(folder, keyFile ? (0, node_fs.readFileSync)(keyFile, "utf8") : void 0);
				} catch (err) {
					return fail(err.message);
				}
			})();
			const outDir = flags.out?.[0] ?? ".";
			(0, node_fs.mkdirSync)(outDir, { recursive: true });
			const file = (0, node_path.join)(outDir, `${r.manifest.id}-${r.manifest.version}.alfieskill`);
			(0, node_fs.writeFileSync)(file, r.bytes);
			ok(`Packed ${r.fileCount} file${r.fileCount === 1 ? "" : "s"} into ${file} (${(r.bytes.length / 1024).toFixed(0)} KB)`);
			if (r.fingerprint) console.log(`  Signed by maker key ${r.fingerprint}`);
			else warn("Not signed (use --key with a key from  alfie-skill keygen): Alfie will say it can't tell who made it.");
			return;
		}
		case "inspect": {
			const file = pos[0] ?? fail("Usage: alfie-skill inspect <file.alfieskill>");
			const r = readSkillPackage((0, node_fs.readFileSync)(file));
			if (!r.ok) fail(r.error);
			ok(`${r.manifest.name} ${r.manifest.version} (${r.manifest.id}): contents intact`);
			console.log(`  ${r.signer ? `Signed by maker key ${r.signer}` : "Not signed"}`);
			console.log(`  Files: ${Object.keys(r.files).join(", ")}`);
			console.log(`  Tools: ${r.manifest.tools.map((t) => t.name).join(", ")}`);
			return;
		}
		case "catalogue": return catalogue(pos, flags);
		case "--version":
		case "version":
			console.log(VERSION);
			return;
		default:
			console.log(`alfie-skill ${VERSION}: make skills for Alfie\n
  create <folder> [--name "My skill"]           start a new skill from a template
  validate [folder]                             check skill.json and that the code exports its tools
  run [folder] <tool> [json] [--folder <dir>]   run one tool exactly as Alfie would (sandboxed)
  test [folder]                                 run the cases in tests.json
  keygen [--out <file>]                         make a signing key (keep it secret)
  pack [folder] [--key <file>] [--out <dir>]    make a .alfieskill package
  inspect <file.alfieskill>                     check a package and show what's in it

Marketplace curator:
  catalogue init <dir>                          start a marketplace folder (catalogue.json)
  catalogue add <dir> <file> --summary "..."    add or update a .alfieskill, .vrm, or voice/personality .json
       [--category Productivity|Tools|Fun|Characters|Other] [--image <png|jpg>] [--description "..."]
       characters also: --name "..." --version 1.0.0 [--author "..."] [--licence "..."] [--id my-id]
  catalogue review <dir> <pr>                   fetch an upload (pull request) into a review folder
  catalogue add-submission <dir> <folder>       add a reviewed upload (pictures, tags and all)
  catalogue remove <dir> <id>                   take an item out
  catalogue list <dir>                          show what's in it
  catalogue sign <dir> --key <curator key>      sign it (do this last, after every change)
  catalogue stats <dir>                         downloads, reviews and stats.json (the GitHub Action runs this)

Guide: https://github.com/AlfieWorldSupport/alfie-marketplace/blob/main/MAKING-SKILLS.md (submit: SUBMITTING.md there)`);
			if (cmd && cmd !== "help" && cmd !== "--help") process.exit(1);
	}
}
var sha = (b) => (0, node_crypto.createHash)("sha256").update(b).digest("hex");
function readCatalogue(dir) {
	const file = (0, node_path.join)(dir, "catalogue.json");
	if (!(0, node_fs.existsSync)(file)) fail(`No catalogue.json in ${dir}. Start one with  alfie-skill catalogue init ${dir}`);
	const parsed = catalogueSchema.safeParse(JSON.parse((0, node_fs.readFileSync)(file, "utf8")));
	if (!parsed.success) fail(`catalogue.json isn't valid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
	return parsed.data;
}
/** A submission folder (from `catalogue review`): submission.json checked, and every file it names present. */
function readSubmission(folder) {
	const file = (0, node_path.join)(folder, "submission.json");
	if (!(0, node_fs.existsSync)(file)) fail(`No submission.json in ${folder}.`);
	const parsed = submissionSchema.safeParse(JSON.parse((0, node_fs.readFileSync)(file, "utf8")));
	if (!parsed.success) fail(`submission.json isn't valid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
	for (const f of [parsed.data.file, ...parsed.data.images]) if (!(0, node_fs.existsSync)((0, node_path.join)(folder, f))) fail(`${f} is missing from the submission.`);
	return parsed.data;
}
/** Every listing (skills and characters, then voices, personalities and animations). */
var allItems = (c) => [...c.items, ...c.extras];
/**
* Add or replace a listing. Voices and personalities go in `extras`, which versions of Alfie before 0.26 skip (their
* catalogue check would refuse a kind they don't know). Returns whether it replaced one.
*/
function putItem(c, item) {
	const was = allItems(c).some((x) => x.id === item.id);
	c.items = c.items.filter((x) => x.id !== item.id);
	c.extras = c.extras.filter((x) => x.id !== item.id);
	if (isExtraKind(item.kind)) c.extras.push(item);
	else c.items.push(item);
	return was;
}
function writeCatalogue(dir, c) {
	c.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
	(0, node_fs.writeFileSync)((0, node_path.join)(dir, "catalogue.json"), `${JSON.stringify(c, null, 2)}\n`);
	(0, node_fs.rmSync)((0, node_path.join)(dir, "catalogue.sig"), { force: true });
}
function catalogue(pos, flags) {
	const [sub, dir = ".", arg] = pos;
	const flag = (k) => flags[k]?.[0];
	switch (sub) {
		case "init":
			if ((0, node_fs.existsSync)((0, node_path.join)(dir, "catalogue.json"))) fail(`${dir} already has a catalogue.json.`);
			(0, node_fs.mkdirSync)(dir, { recursive: true });
			writeCatalogue(dir, {
				format: "alfie-catalogue",
				formatVersion: 1,
				name: "Alfie Marketplace",
				updatedAt: "",
				items: [],
				extras: []
			});
			(0, node_fs.writeFileSync)((0, node_path.join)(dir, "README.md"), "# Alfie Marketplace\n\nThe catalogue Alfie shows in its Marketplace window. Managed with  alfie-skill catalogue …  and signed with the curator key; Alfie ignores it unless catalogue.sig matches.\n");
			ok(`Started a marketplace in ${dir}`);
			return;
		case "add": {
			const file = arg ?? fail("Usage: alfie-skill catalogue add <dir> <file.alfieskill|file.vrm> --summary \"...\"");
			const summary = flag("summary") ?? fail("Give it a one-line --summary (shown on its card).");
			const category = flag("category") ?? "Other";
			if (!MARKET_CATEGORIES.includes(category)) fail(`--category must be one of: ${MARKET_CATEGORIES.join(", ")}`);
			const c = readCatalogue(dir);
			const bytes = (0, node_fs.readFileSync)(file);
			let item;
			if (file.toLowerCase().endsWith(".alfieskill")) {
				const r = readSkillPackage(bytes);
				if (!r.ok) fail(r.error);
				const m = r.manifest;
				const rel = `skills/${m.id}-${m.version}.alfieskill`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, "skills"), { recursive: true });
				(0, node_fs.copyFileSync)(file, (0, node_path.join)(dir, rel));
				item = {
					id: m.id,
					kind: "skill",
					name: m.name,
					version: m.version,
					author: m.author,
					summary,
					description: flag("description") ?? m.description,
					category,
					file: rel,
					sha256: sha(bytes),
					size: bytes.length,
					permissions: m.permissions,
					signer: r.signer,
					addedAt: (/* @__PURE__ */ new Date()).toISOString(),
					gallery: [],
					tags: [],
					mature: false
				};
				if (!r.signer) warn("This skill package isn't signed by its maker. It can still be listed, but users will see \"Not signed\".");
			} else if (file.toLowerCase().endsWith(".vrm")) {
				if (bytes.subarray(0, 4).toString("latin1") !== "glTF") fail("That file isn't a VRM (binary glTF).");
				if (bytes.length > 157286400) fail("Characters can be at most 150 MB.");
				if (bytes.length > 99614720) warn("Files over 100 MB can't be pushed to a normal GitHub repository.");
				const name = flag("name") ?? fail("Characters need --name \"...\"");
				const version = flag("version") ?? fail("Characters need --version 1.0.0");
				const id = flag("id") ?? `character-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`.slice(0, 60);
				const rel = `characters/${id}-${version}.vrm`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, "characters"), { recursive: true });
				(0, node_fs.copyFileSync)(file, (0, node_path.join)(dir, rel));
				item = {
					id,
					kind: "character",
					name,
					version,
					author: flag("author") ?? "",
					summary,
					description: flag("description") ?? "",
					category: "Characters",
					file: rel,
					sha256: sha(bytes),
					size: bytes.length,
					permissions: [],
					signer: null,
					licence: flag("licence"),
					addedAt: (/* @__PURE__ */ new Date()).toISOString(),
					gallery: [],
					tags: [],
					mature: flags.mature !== void 0
				};
				warn("Only list characters you made or may share: check the model's licence.");
			} else if (file.toLowerCase().endsWith(".glb")) {
				let info;
				try {
					info = checkAccessory(new Uint8Array(bytes));
				} catch (err) {
					return fail(err.message);
				}
				const slot = flag("slot");
				if (!isSlot(slot)) return fail(`Accessories need --slot (${SLOTS.join(", ")}).`);
				const name = flag("name") ?? fail("Accessories need --name \"...\"");
				const version = flag("version") ?? "1.0.0";
				const id = flag("id") ?? slugify(name, "accessory-");
				const rel = `accessories/${id}-${version}.glb`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, "accessories"), { recursive: true });
				(0, node_fs.copyFileSync)(file, (0, node_path.join)(dir, rel));
				let fit;
				try {
					fit = flag("fit") ? cleanFit(JSON.parse(flag("fit"))) : void 0;
				} catch {
					return fail("--fit must be JSON like {\"y\":-0.1,\"size\":1.2}");
				}
				item = {
					id,
					kind: "accessory",
					name,
					version,
					author: flag("author") ?? "",
					summary,
					description: flag("description") ?? "",
					category,
					file: rel,
					sha256: sha(bytes),
					size: bytes.length,
					permissions: [],
					signer: null,
					licence: flag("licence"),
					addedAt: (/* @__PURE__ */ new Date()).toISOString(),
					gallery: [],
					tags: [],
					mature: false,
					slot,
					...fit ? { fit } : {}
				};
				console.log(`  ${info.triangles} triangles, worn on: ${slot}`);
				warn("Only list accessories you made or may share.");
			} else if (file.toLowerCase().endsWith(".vrma")) {
				let clip;
				try {
					clip = parseVrma(new Uint8Array(bytes));
				} catch (err) {
					return fail(err.message);
				}
				const name = flag("name") ?? fail("Animations need --name \"...\"");
				const version = flag("version") ?? "1.0.0";
				const id = flag("id") ?? slugify(name, "animation-");
				const rel = `animations/${id}-${version}.vrma`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, "animations"), { recursive: true });
				(0, node_fs.copyFileSync)(file, (0, node_path.join)(dir, rel));
				item = {
					id,
					kind: "animation",
					name,
					version,
					author: flag("author") ?? "",
					summary,
					description: flag("description") ?? "",
					category,
					file: rel,
					sha256: sha(bytes),
					size: bytes.length,
					permissions: [],
					signer: null,
					licence: flag("licence"),
					addedAt: (/* @__PURE__ */ new Date()).toISOString(),
					gallery: [],
					tags: [],
					mature: false
				};
				console.log(`  ${clip.seconds.toFixed(1)} s, ${clip.rotations.size} body parts`);
				warn("Only list animations you made or may share: many may be used but not passed on.");
			} else if (file.toLowerCase().endsWith(".json")) {
				const text = bytes.toString("utf8");
				const kind = /"format"\s*:\s*"alfie-voice"/.test(text) ? "voice" : /"format"\s*:\s*"alfie-personality"/.test(text) ? "personality" : fail("That .json isn't an Alfie voice or personality.");
				let pack;
				try {
					pack = parsePack(kind, text);
				} catch (err) {
					return fail(err.message);
				}
				const name = flag("name") ?? pack.name;
				const version = flag("version") ?? "1.0.0";
				const id = flag("id") ?? slugify(name, `${kind}-`);
				const folder = kind === "voice" ? "voices" : "personalities";
				const rel = `${folder}/${id}-${version}.json`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, folder), { recursive: true });
				(0, node_fs.copyFileSync)(file, (0, node_path.join)(dir, rel));
				item = {
					id,
					kind,
					name,
					version,
					author: flag("author") ?? "",
					summary,
					description: flag("description") ?? "",
					category,
					file: rel,
					sha256: sha(bytes),
					size: bytes.length,
					permissions: [],
					signer: null,
					addedAt: (/* @__PURE__ */ new Date()).toISOString(),
					gallery: [],
					tags: [],
					mature: false
				};
			} else return fail("Add a .alfieskill, a .vrm, a .vrma, a .glb, or a voice/personality .json file.");
			const image = flag("image");
			if (image) {
				const img = (0, node_fs.readFileSync)(image);
				if (img.length > 2097152) fail("Pictures can be at most 2 MB.");
				if (img[0] !== 137 && img[0] !== 255) fail("Pictures must be PNG or JPEG.");
				const rel = `images/${item.id}${img[0] === 137 ? ".png" : ".jpg"}`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, "images"), { recursive: true });
				(0, node_fs.copyFileSync)(image, (0, node_path.join)(dir, rel));
				item.image = rel;
				item.imageSha256 = sha(img);
			} else {
				const old = allItems(c).find((x) => x.id === item.id);
				if (old?.image) Object.assign(item, {
					image: old.image,
					imageSha256: old.imageSha256,
					gallery: old.gallery
				});
			}
			const was = putItem(c, item);
			writeCatalogue(dir, c);
			ok(`${was ? "Updated" : "Added"} ${item.name} ${item.version} (${item.kind}). Sign the catalogue again before publishing.`);
			return;
		}
		case "review": {
			const pr = arg && /^\d+$/.test(arg) ? arg : fail("Usage: alfie-skill catalogue review <dir> <pull request number>");
			readCatalogue(dir);
			const git = (...a) => (0, node_child_process.execFileSync)("git", [
				"-C",
				dir,
				...a
			], { maxBuffer: 314572800 });
			git("fetch", "--quiet", "origin", `pull/${pr}/head`);
			const changed = git("diff", "--name-only", git("merge-base", "HEAD", "FETCH_HEAD").toString().trim(), "FETCH_HEAD").toString().split(/\r?\n/).filter(Boolean);
			const outside = changed.filter((p) => !p.startsWith("submissions/"));
			if (outside.length) warn(`This pull request also changes files outside submissions/ (${outside.slice(0, 5).join(", ")}). Never merge it.`);
			const folders = [...new Set(changed.filter((p) => p.startsWith("submissions/")).map((p) => p.split("/").slice(0, 2).join("/")))];
			if (folders.length !== 1) fail(`Expected one submission folder in the pull request, found ${folders.length}.`);
			const out = (0, node_path.resolve)(dir, "..", "submission-reviews", `pr-${pr}`);
			(0, node_fs.rmSync)(out, {
				recursive: true,
				force: true
			});
			(0, node_fs.mkdirSync)(out, { recursive: true });
			for (const p of changed.filter((x) => x.startsWith(`${folders[0]}/`))) {
				const name = (0, node_path.basename)(p);
				if (!/^[\w.-]+$/.test(name) || p.split("/").length !== 3) fail(`Unexpected file ${p}.`);
				(0, node_fs.writeFileSync)((0, node_path.join)(out, name), git("show", `FETCH_HEAD:${p}`));
			}
			const s = readSubmission(out);
			console.log(`  ${s.kind[0].toUpperCase()}${s.kind.slice(1)}: ${s.name} ${s.version}${s.author ? ` by ${s.author}` : ""} (id ${s.id}), from @${s.submittedBy}`);
			console.log(`  ${s.summary}`);
			if (s.kind === "skill") {
				const r = readSkillPackage((0, node_fs.readFileSync)((0, node_path.join)(out, s.file)));
				if (!r.ok) fail(r.error);
				console.log(`  Signed: ${r.signer ?? "no"} · permissions: ${r.manifest.permissions.join(", ") || "none"} · source: ${s.sourceUrl ?? "(none)"}`);
				if (r.signer !== s.signer) warn("The package's signer doesn't match the one in submission.json.");
				const old = readCatalogue(dir).items.find((i) => i.id === s.id);
				if (old && old.signer && old.signer !== r.signer) warn(`The listed version is signed by a different key (${old.signer}). This may not be the same maker.`);
			} else if (s.kind === "accessory") try {
				console.log(`  ${checkAccessory(new Uint8Array((0, node_fs.readFileSync)((0, node_path.join)(out, s.file)))).triangles} triangles, worn on: ${s.slot ?? "(no slot)"} · licence: ${s.licence ?? "(none)"}`);
			} catch (err) {
				fail(err.message);
			}
			else if (s.kind === "animation") try {
				const clip = parseVrma(new Uint8Array((0, node_fs.readFileSync)((0, node_path.join)(out, s.file))));
				console.log(`  ${clip.seconds.toFixed(1)} s, ${clip.rotations.size} body parts · licence: ${s.licence ?? "(none)"}`);
			} catch (err) {
				fail(err.message);
			}
			else console.log(`  Licence: ${s.licence ?? "(none)"}${s.mature ? " · mature content" : ""}`);
			console.log(`  Pictures: ${s.images.length}`);
			ok(`Saved to ${out}. Check it (skills: read the source and try it; characters: the licence and the model), then:\n  alfie-skill catalogue add-submission ${dir} ${out}`);
			return;
		}
		case "add-submission": {
			const from = arg ?? fail("Usage: alfie-skill catalogue add-submission <dir> <submission folder>");
			const s = readSubmission(from);
			const c = readCatalogue(dir);
			const bytes = (0, node_fs.readFileSync)((0, node_path.join)(from, s.file));
			let rel;
			let signer = null;
			let permissions = [];
			if (s.kind === "skill") {
				const r = readSkillPackage(bytes);
				if (!r.ok) fail(r.error);
				if (r.manifest.id !== s.id || r.manifest.version !== s.version) fail("The package id or version differs from submission.json.");
				signer = r.signer;
				permissions = r.manifest.permissions;
				rel = `skills/${s.id}-${s.version}.alfieskill`;
			} else if (s.kind === "character") {
				if (bytes.subarray(0, 4).toString("latin1") !== "glTF") fail("The character file isn't a VRM (binary glTF).");
				rel = `characters/${s.id}-${s.version}.vrm`;
			} else if (s.kind === "accessory") {
				if (!s.slot) return fail("The submission does not say where the accessory is worn.");
				try {
					checkAccessory(new Uint8Array(bytes));
				} catch (err) {
					return fail(`The accessory can't be used: ${err.message}`);
				}
				rel = `accessories/${s.id}-${s.version}.glb`;
			} else if (s.kind === "animation") {
				try {
					parseVrma(new Uint8Array(bytes));
				} catch (err) {
					return fail(`The animation can't be read: ${err.message}`);
				}
				rel = `animations/${s.id}-${s.version}.vrma`;
			} else {
				try {
					parsePack(s.kind, bytes.toString("utf8"));
				} catch (err) {
					return fail(`The ${s.kind} file can't be read: ${err.message}`);
				}
				rel = `${s.kind === "voice" ? "voices" : "personalities"}/${s.id}-${s.version}.json`;
			}
			(0, node_fs.mkdirSync)((0, node_path.join)(dir, rel.split("/")[0]), { recursive: true });
			(0, node_fs.writeFileSync)((0, node_path.join)(dir, rel), bytes);
			const pics = [];
			for (const [i, name] of s.images.entries()) {
				const img = (0, node_fs.readFileSync)((0, node_path.join)(from, name));
				if (img.length > 2097152 || img[0] !== 137 && img[0] !== 255) fail(`${name}: pictures must be PNG or JPEG, at most 2 MB.`);
				const p = `images/${s.id}${i ? `-${i + 1}` : ""}${img[0] === 137 ? ".png" : ".jpg"}`;
				(0, node_fs.mkdirSync)((0, node_path.join)(dir, "images"), { recursive: true });
				(0, node_fs.writeFileSync)((0, node_path.join)(dir, p), img);
				pics.push({
					path: p,
					sha256: sha(img)
				});
			}
			const item = {
				id: s.id,
				kind: s.kind,
				name: s.name,
				version: s.version,
				author: s.author,
				summary: s.summary,
				description: s.description,
				category: s.kind === "character" ? "Characters" : s.category,
				file: rel,
				sha256: sha(bytes),
				size: bytes.length,
				permissions,
				signer,
				licence: s.licence,
				image: pics[0]?.path,
				imageSha256: pics[0]?.sha256,
				gallery: pics.slice(1),
				tags: s.tags,
				mature: s.mature,
				sourceUrl: s.sourceUrl,
				supportUrl: s.supportUrl,
				addedAt: (/* @__PURE__ */ new Date()).toISOString(),
				...s.kind === "accessory" ? {
					slot: s.slot,
					fit: s.fit
				} : {}
			};
			const was = putItem(c, item);
			writeCatalogue(dir, c);
			ok(`${was ? "Updated" : "Added"} ${item.name} ${item.version} (${item.kind}) from @${s.submittedBy}. Sign the catalogue, push, and close the pull request (don't merge it).`);
			return;
		}
		case "remove": {
			const id = arg ?? fail("Usage: alfie-skill catalogue remove <dir> <id>");
			const c = readCatalogue(dir);
			const before = allItems(c).length;
			c.items = c.items.filter((x) => x.id !== id);
			c.extras = c.extras.filter((x) => x.id !== id);
			if (allItems(c).length === before) fail(`No item ${id}.`);
			writeCatalogue(dir, c);
			ok(`Removed ${id} (its files stay in the folder). Sign the catalogue again before publishing.`);
			return;
		}
		case "list": {
			const c = readCatalogue(dir);
			for (const i of allItems(c)) console.log(`  ${i.kind.padEnd(11)} ${i.id} ${i.version}  ${i.name}: ${i.summary}`);
			console.log(`  ${allItems(c).length} item${allItems(c).length === 1 ? "" : "s"} · ${(0, node_fs.existsSync)((0, node_path.join)(dir, "catalogue.sig")) ? "signed" : "NOT signed yet"}`);
			return;
		}
		case "sign": {
			const keyFile = flag("key") ?? fail("Usage: alfie-skill catalogue sign <dir> --key <curator key file>");
			const c = readCatalogue(dir);
			for (const i of allItems(c)) {
				const f = (0, node_path.join)(dir, i.file);
				if (!(0, node_fs.existsSync)(f)) fail(`${i.id}: ${i.file} is missing.`);
				const b = (0, node_fs.readFileSync)(f);
				if (b.length !== i.size || sha(b) !== i.sha256) fail(`${i.id}: ${i.file} doesn't match the catalogue (add it again).`);
			}
			const bytes = (0, node_fs.readFileSync)((0, node_path.join)(dir, "catalogue.json"));
			const key = (0, node_crypto.createPrivateKey)((0, node_fs.readFileSync)(keyFile, "utf8"));
			(0, node_fs.writeFileSync)((0, node_path.join)(dir, "catalogue.sig"), (0, node_crypto.sign)(null, bytes, key).toString("base64"));
			ok(`Signed ${allItems(c).length} item${allItems(c).length === 1 ? "" : "s"} with curator key ${keyFingerprint((0, node_crypto.createPublicKey)(key))}. Now push the folder to GitHub.`);
			return;
		}
		case "stats": {
			const token = process.env.GITHUB_TOKEN || fail("catalogue stats needs GITHUB_TOKEN (it runs in the GitHub Action).");
			const repo = process.env.GITHUB_REPOSITORY || fail("catalogue stats needs GITHUB_REPOSITORY (owner/name).");
			readCatalogue(dir);
			return runStatsJob(dir, repo, githubStatsApi(token, process.env.GITHUB_API_URL), (line) => console.log(`  ${line}`)).then((r) => ok(r.written ? "stats.json updated." : "stats.json already up to date."), (err) => fail(`Stats failed: ${err?.message ?? String(err)}`));
		}
		default: fail("Usage: alfie-skill catalogue init|add|review|add-submission|remove|list|sign|stats <dir> …");
	}
}
main();
