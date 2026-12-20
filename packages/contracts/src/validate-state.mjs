/* Generated from original SC MFD schemas. Bundled AJV/esbuild MIT helpers: see ../../../THIRD_PARTY_NOTICES.md and ../../../licenses/. */
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) =>
  function __require() {
    return (
      mod ||
        (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod),
      mod.exports
    );
  };

// node_modules/ajv/dist/runtime/ucs2length.js
var require_ucs2length = __commonJS({
  "node_modules/ajv/dist/runtime/ucs2length.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    function ucs2length(str) {
      const len = str.length;
      let length = 0;
      let pos = 0;
      let value;
      while (pos < len) {
        length++;
        value = str.charCodeAt(pos++);
        if (value >= 55296 && value <= 56319 && pos < len) {
          value = str.charCodeAt(pos);
          if ((value & 64512) === 56320) pos++;
        }
      }
      return length;
    }
    exports.default = ucs2length;
    ucs2length.code = 'require("ajv/dist/runtime/ucs2length").default';
  },
});

// validator.mjs
var validate = validate21;
var validator_default = validate21;
var schema6 = {
  type: "object",
  additionalProperties: false,
  required: [
    "protocolVersion",
    "mode",
    "scenario",
    "sessionId",
    "revision",
    "connection",
    "game",
    "actor",
    "vehicle",
    "contract",
  ],
  properties: {
    protocolVersion: { const: 1 },
    mode: { const: "simulator" },
    scenario: {
      enum: [
        "menu",
        "on-foot",
        "eva",
        "flight",
        "mining",
        "quantum",
        "death",
        "stale",
        "reconnect",
      ],
    },
    sessionId: { type: "string", pattern: "^sim-[A-Za-z0-9-]+$" },
    revision: { type: "integer", minimum: 0 },
    connection: { enum: ["simulator", "stale", "offline", "connecting"] },
    game: { enum: ["menu", "on-foot", "eva", "seated", "dead"] },
    actor: {
      anyOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["health", "oxygen", "alive"],
          properties: {
            health: { $ref: "#/$defs/NumberReading" },
            oxygen: { $ref: "#/$defs/NumberReading" },
            alive: { $ref: "#/$defs/BooleanReading" },
          },
        },
        { type: "null" },
      ],
    },
    vehicle: {
      anyOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["speed", "altitude", "fuel", "shield", "gearDeployed"],
          properties: {
            speed: { $ref: "#/$defs/NumberReading" },
            altitude: { $ref: "#/$defs/NumberReading" },
            fuel: { $ref: "#/$defs/NumberReading" },
            shield: { $ref: "#/$defs/NumberReading" },
            gearDeployed: { $ref: "#/$defs/BooleanReading" },
          },
        },
        { type: "null" },
      ],
    },
    contract: { $ref: "#/$defs/StringReading" },
  },
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "SimState",
  $defs: {
    NumberReading: {
      type: "object",
      additionalProperties: false,
      required: [
        "value",
        "unit",
        "quality",
        "origin",
        "sensitivity",
        "observedAt",
        "sourceVersion",
      ],
      properties: {
        value: { type: ["number", "null"] },
        unit: { type: ["string", "null"] },
        quality: {
          enum: ["live", "manual", "estimated", "stale", "unavailable"],
        },
        origin: { const: "simulator" },
        sensitivity: { const: "public_reference" },
        observedAt: {
          type: "string",
          pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
        },
        sourceVersion: { const: "sc-mfd.synthetic.v1" },
        confidence: { type: "number", minimum: 0, maximum: 1 },
        reason: { type: "string", minLength: 1 },
      },
      allOf: [
        {
          if: { properties: { quality: { const: "unavailable" } } },
          then: {
            properties: { value: { type: "null" } },
            required: ["reason"],
          },
        },
        {
          if: { properties: { quality: { const: "stale" } } },
          then: { required: ["reason"] },
        },
      ],
    },
    BooleanReading: {
      type: "object",
      additionalProperties: false,
      required: [
        "value",
        "unit",
        "quality",
        "origin",
        "sensitivity",
        "observedAt",
        "sourceVersion",
      ],
      properties: {
        value: { type: ["boolean", "null"] },
        unit: { type: ["string", "null"] },
        quality: {
          enum: ["live", "manual", "estimated", "stale", "unavailable"],
        },
        origin: { const: "simulator" },
        sensitivity: { const: "public_reference" },
        observedAt: {
          type: "string",
          pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
        },
        sourceVersion: { const: "sc-mfd.synthetic.v1" },
        confidence: { type: "number", minimum: 0, maximum: 1 },
        reason: { type: "string", minLength: 1 },
      },
      allOf: [
        {
          if: { properties: { quality: { const: "unavailable" } } },
          then: {
            properties: { value: { type: "null" } },
            required: ["reason"],
          },
        },
        {
          if: { properties: { quality: { const: "stale" } } },
          then: { required: ["reason"] },
        },
      ],
    },
    StringReading: {
      type: "object",
      additionalProperties: false,
      required: [
        "value",
        "unit",
        "quality",
        "origin",
        "sensitivity",
        "observedAt",
        "sourceVersion",
      ],
      properties: {
        value: { type: ["string", "null"] },
        unit: { type: ["string", "null"] },
        quality: {
          enum: ["live", "manual", "estimated", "stale", "unavailable"],
        },
        origin: { const: "simulator" },
        sensitivity: { const: "public_reference" },
        observedAt: {
          type: "string",
          pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
        },
        sourceVersion: { const: "sc-mfd.synthetic.v1" },
        confidence: { type: "number", minimum: 0, maximum: 1 },
        reason: { type: "string", minLength: 1 },
      },
      allOf: [
        {
          if: { properties: { quality: { const: "unavailable" } } },
          then: {
            properties: { value: { type: "null" } },
            required: ["reason"],
          },
        },
        {
          if: { properties: { quality: { const: "stale" } } },
          then: { required: ["reason"] },
        },
      ],
    },
  },
};
var func2 = Object.prototype.hasOwnProperty;
var pattern0 = new RegExp("^sim-[A-Za-z0-9-]+$", "u");
var schema7 = {
  type: "object",
  additionalProperties: false,
  required: [
    "value",
    "unit",
    "quality",
    "origin",
    "sensitivity",
    "observedAt",
    "sourceVersion",
  ],
  properties: {
    value: { type: ["number", "null"] },
    unit: { type: ["string", "null"] },
    quality: { enum: ["live", "manual", "estimated", "stale", "unavailable"] },
    origin: { const: "simulator" },
    sensitivity: { const: "public_reference" },
    observedAt: {
      type: "string",
      pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
    },
    sourceVersion: { const: "sc-mfd.synthetic.v1" },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    reason: { type: "string", minLength: 1 },
  },
  allOf: [
    {
      if: { properties: { quality: { const: "unavailable" } } },
      then: { properties: { value: { type: "null" } }, required: ["reason"] },
    },
    {
      if: { properties: { quality: { const: "stale" } } },
      then: { required: ["reason"] },
    },
  ],
};
var func4 = require_ucs2length().default;
var pattern1 = new RegExp("^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$", "u");
function validate22(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data } = {},
) {
  let vErrors = null;
  let errors = 0;
  const _errs1 = errors;
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.quality !== void 0) {
      if ("unavailable" !== data.quality) {
        const err0 = {};
        if (vErrors === null) {
          vErrors = [err0];
        } else {
          vErrors.push(err0);
        }
        errors++;
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  if (_valid0) {
    const _errs5 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing0;
      if (data.reason === void 0 && (missing0 = "reason")) {
        validate22.errors = [
          {
            instancePath,
            schemaPath: "#/allOf/0/then/required",
            keyword: "required",
            params: { missingProperty: missing0 },
            message: "must have required property '" + missing0 + "'",
          },
        ];
        return false;
      } else {
        if (data.value !== void 0) {
          if (data.value !== null) {
            validate22.errors = [
              {
                instancePath: instancePath + "/value",
                schemaPath: "#/allOf/0/then/properties/value/type",
                keyword: "type",
                params: { type: "null" },
                message: "must be null",
              },
            ];
            return false;
          }
        }
      }
    }
    var _valid0 = _errs5 === errors;
    valid1 = _valid0;
  }
  if (!valid1) {
    const err1 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema',
    };
    if (vErrors === null) {
      vErrors = [err1];
    } else {
      vErrors.push(err1);
    }
    errors++;
    validate22.errors = vErrors;
    return false;
  }
  var valid0 = _errs1 === errors;
  if (valid0) {
    const _errs8 = errors;
    const _errs9 = errors;
    let valid4 = true;
    const _errs10 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.quality !== void 0) {
        if ("stale" !== data.quality) {
          const err2 = {};
          if (vErrors === null) {
            vErrors = [err2];
          } else {
            vErrors.push(err2);
          }
          errors++;
        }
      }
    }
    var _valid1 = _errs10 === errors;
    errors = _errs9;
    if (vErrors !== null) {
      if (_errs9) {
        vErrors.length = _errs9;
      } else {
        vErrors = null;
      }
    }
    if (_valid1) {
      const _errs12 = errors;
      if (data && typeof data == "object" && !Array.isArray(data)) {
        let missing1;
        if (data.reason === void 0 && (missing1 = "reason")) {
          validate22.errors = [
            {
              instancePath,
              schemaPath: "#/allOf/1/then/required",
              keyword: "required",
              params: { missingProperty: missing1 },
              message: "must have required property '" + missing1 + "'",
            },
          ];
          return false;
        }
      }
      var _valid1 = _errs12 === errors;
      valid4 = _valid1;
    }
    if (!valid4) {
      const err3 = {
        instancePath,
        schemaPath: "#/allOf/1/if",
        keyword: "if",
        params: { failingKeyword: "then" },
        message: 'must match "then" schema',
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
      validate22.errors = vErrors;
      return false;
    }
    var valid0 = _errs8 === errors;
  }
  if (errors === 0) {
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing2;
      if (
        (data.value === void 0 && (missing2 = "value")) ||
        (data.unit === void 0 && (missing2 = "unit")) ||
        (data.quality === void 0 && (missing2 = "quality")) ||
        (data.origin === void 0 && (missing2 = "origin")) ||
        (data.sensitivity === void 0 && (missing2 = "sensitivity")) ||
        (data.observedAt === void 0 && (missing2 = "observedAt")) ||
        (data.sourceVersion === void 0 && (missing2 = "sourceVersion"))
      ) {
        validate22.errors = [
          {
            instancePath,
            schemaPath: "#/required",
            keyword: "required",
            params: { missingProperty: missing2 },
            message: "must have required property '" + missing2 + "'",
          },
        ];
        return false;
      } else {
        const _errs13 = errors;
        for (const key0 in data) {
          if (!func2.call(schema7.properties, key0)) {
            validate22.errors = [
              {
                instancePath,
                schemaPath: "#/additionalProperties",
                keyword: "additionalProperties",
                params: { additionalProperty: key0 },
                message: "must NOT have additional properties",
              },
            ];
            return false;
            break;
          }
        }
        if (_errs13 === errors) {
          if (data.value !== void 0) {
            let data3 = data.value;
            const _errs14 = errors;
            if (!(typeof data3 == "number") && data3 !== null) {
              validate22.errors = [
                {
                  instancePath: instancePath + "/value",
                  schemaPath: "#/properties/value/type",
                  keyword: "type",
                  params: { type: schema7.properties.value.type },
                  message: "must be number,null",
                },
              ];
              return false;
            }
            var valid6 = _errs14 === errors;
          } else {
            var valid6 = true;
          }
          if (valid6) {
            if (data.unit !== void 0) {
              let data4 = data.unit;
              const _errs16 = errors;
              if (typeof data4 !== "string" && data4 !== null) {
                validate22.errors = [
                  {
                    instancePath: instancePath + "/unit",
                    schemaPath: "#/properties/unit/type",
                    keyword: "type",
                    params: { type: schema7.properties.unit.type },
                    message: "must be string,null",
                  },
                ];
                return false;
              }
              var valid6 = _errs16 === errors;
            } else {
              var valid6 = true;
            }
            if (valid6) {
              if (data.quality !== void 0) {
                let data5 = data.quality;
                const _errs18 = errors;
                if (
                  !(
                    data5 === "live" ||
                    data5 === "manual" ||
                    data5 === "estimated" ||
                    data5 === "stale" ||
                    data5 === "unavailable"
                  )
                ) {
                  validate22.errors = [
                    {
                      instancePath: instancePath + "/quality",
                      schemaPath: "#/properties/quality/enum",
                      keyword: "enum",
                      params: {
                        allowedValues: schema7.properties.quality.enum,
                      },
                      message: "must be equal to one of the allowed values",
                    },
                  ];
                  return false;
                }
                var valid6 = _errs18 === errors;
              } else {
                var valid6 = true;
              }
              if (valid6) {
                if (data.origin !== void 0) {
                  const _errs19 = errors;
                  if ("simulator" !== data.origin) {
                    validate22.errors = [
                      {
                        instancePath: instancePath + "/origin",
                        schemaPath: "#/properties/origin/const",
                        keyword: "const",
                        params: { allowedValue: "simulator" },
                        message: "must be equal to constant",
                      },
                    ];
                    return false;
                  }
                  var valid6 = _errs19 === errors;
                } else {
                  var valid6 = true;
                }
                if (valid6) {
                  if (data.sensitivity !== void 0) {
                    const _errs20 = errors;
                    if ("public_reference" !== data.sensitivity) {
                      validate22.errors = [
                        {
                          instancePath: instancePath + "/sensitivity",
                          schemaPath: "#/properties/sensitivity/const",
                          keyword: "const",
                          params: { allowedValue: "public_reference" },
                          message: "must be equal to constant",
                        },
                      ];
                      return false;
                    }
                    var valid6 = _errs20 === errors;
                  } else {
                    var valid6 = true;
                  }
                  if (valid6) {
                    if (data.observedAt !== void 0) {
                      let data8 = data.observedAt;
                      const _errs21 = errors;
                      if (errors === _errs21) {
                        if (typeof data8 === "string") {
                          if (!pattern1.test(data8)) {
                            validate22.errors = [
                              {
                                instancePath: instancePath + "/observedAt",
                                schemaPath: "#/properties/observedAt/pattern",
                                keyword: "pattern",
                                params: {
                                  pattern:
                                    "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
                                },
                                message:
                                  'must match pattern "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$"',
                              },
                            ];
                            return false;
                          }
                        } else {
                          validate22.errors = [
                            {
                              instancePath: instancePath + "/observedAt",
                              schemaPath: "#/properties/observedAt/type",
                              keyword: "type",
                              params: { type: "string" },
                              message: "must be string",
                            },
                          ];
                          return false;
                        }
                      }
                      var valid6 = _errs21 === errors;
                    } else {
                      var valid6 = true;
                    }
                    if (valid6) {
                      if (data.sourceVersion !== void 0) {
                        const _errs23 = errors;
                        if ("sc-mfd.synthetic.v1" !== data.sourceVersion) {
                          validate22.errors = [
                            {
                              instancePath: instancePath + "/sourceVersion",
                              schemaPath: "#/properties/sourceVersion/const",
                              keyword: "const",
                              params: { allowedValue: "sc-mfd.synthetic.v1" },
                              message: "must be equal to constant",
                            },
                          ];
                          return false;
                        }
                        var valid6 = _errs23 === errors;
                      } else {
                        var valid6 = true;
                      }
                      if (valid6) {
                        if (data.confidence !== void 0) {
                          let data10 = data.confidence;
                          const _errs24 = errors;
                          if (errors === _errs24) {
                            if (typeof data10 == "number") {
                              if (data10 > 1 || isNaN(data10)) {
                                validate22.errors = [
                                  {
                                    instancePath: instancePath + "/confidence",
                                    schemaPath:
                                      "#/properties/confidence/maximum",
                                    keyword: "maximum",
                                    params: { comparison: "<=", limit: 1 },
                                    message: "must be <= 1",
                                  },
                                ];
                                return false;
                              } else {
                                if (data10 < 0 || isNaN(data10)) {
                                  validate22.errors = [
                                    {
                                      instancePath:
                                        instancePath + "/confidence",
                                      schemaPath:
                                        "#/properties/confidence/minimum",
                                      keyword: "minimum",
                                      params: { comparison: ">=", limit: 0 },
                                      message: "must be >= 0",
                                    },
                                  ];
                                  return false;
                                }
                              }
                            } else {
                              validate22.errors = [
                                {
                                  instancePath: instancePath + "/confidence",
                                  schemaPath: "#/properties/confidence/type",
                                  keyword: "type",
                                  params: { type: "number" },
                                  message: "must be number",
                                },
                              ];
                              return false;
                            }
                          }
                          var valid6 = _errs24 === errors;
                        } else {
                          var valid6 = true;
                        }
                        if (valid6) {
                          if (data.reason !== void 0) {
                            let data11 = data.reason;
                            const _errs26 = errors;
                            if (errors === _errs26) {
                              if (typeof data11 === "string") {
                                if (func4(data11) < 1) {
                                  validate22.errors = [
                                    {
                                      instancePath: instancePath + "/reason",
                                      schemaPath:
                                        "#/properties/reason/minLength",
                                      keyword: "minLength",
                                      params: { limit: 1 },
                                      message:
                                        "must NOT have fewer than 1 characters",
                                    },
                                  ];
                                  return false;
                                }
                              } else {
                                validate22.errors = [
                                  {
                                    instancePath: instancePath + "/reason",
                                    schemaPath: "#/properties/reason/type",
                                    keyword: "type",
                                    params: { type: "string" },
                                    message: "must be string",
                                  },
                                ];
                                return false;
                              }
                            }
                            var valid6 = _errs26 === errors;
                          } else {
                            var valid6 = true;
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    } else {
      validate22.errors = [
        {
          instancePath,
          schemaPath: "#/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object",
        },
      ];
      return false;
    }
  }
  validate22.errors = vErrors;
  return errors === 0;
}
var schema8 = {
  type: "object",
  additionalProperties: false,
  required: [
    "value",
    "unit",
    "quality",
    "origin",
    "sensitivity",
    "observedAt",
    "sourceVersion",
  ],
  properties: {
    value: { type: ["boolean", "null"] },
    unit: { type: ["string", "null"] },
    quality: { enum: ["live", "manual", "estimated", "stale", "unavailable"] },
    origin: { const: "simulator" },
    sensitivity: { const: "public_reference" },
    observedAt: {
      type: "string",
      pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
    },
    sourceVersion: { const: "sc-mfd.synthetic.v1" },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    reason: { type: "string", minLength: 1 },
  },
  allOf: [
    {
      if: { properties: { quality: { const: "unavailable" } } },
      then: { properties: { value: { type: "null" } }, required: ["reason"] },
    },
    {
      if: { properties: { quality: { const: "stale" } } },
      then: { required: ["reason"] },
    },
  ],
};
function validate25(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data } = {},
) {
  let vErrors = null;
  let errors = 0;
  const _errs1 = errors;
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.quality !== void 0) {
      if ("unavailable" !== data.quality) {
        const err0 = {};
        if (vErrors === null) {
          vErrors = [err0];
        } else {
          vErrors.push(err0);
        }
        errors++;
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  if (_valid0) {
    const _errs5 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing0;
      if (data.reason === void 0 && (missing0 = "reason")) {
        validate25.errors = [
          {
            instancePath,
            schemaPath: "#/allOf/0/then/required",
            keyword: "required",
            params: { missingProperty: missing0 },
            message: "must have required property '" + missing0 + "'",
          },
        ];
        return false;
      } else {
        if (data.value !== void 0) {
          if (data.value !== null) {
            validate25.errors = [
              {
                instancePath: instancePath + "/value",
                schemaPath: "#/allOf/0/then/properties/value/type",
                keyword: "type",
                params: { type: "null" },
                message: "must be null",
              },
            ];
            return false;
          }
        }
      }
    }
    var _valid0 = _errs5 === errors;
    valid1 = _valid0;
  }
  if (!valid1) {
    const err1 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema',
    };
    if (vErrors === null) {
      vErrors = [err1];
    } else {
      vErrors.push(err1);
    }
    errors++;
    validate25.errors = vErrors;
    return false;
  }
  var valid0 = _errs1 === errors;
  if (valid0) {
    const _errs8 = errors;
    const _errs9 = errors;
    let valid4 = true;
    const _errs10 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.quality !== void 0) {
        if ("stale" !== data.quality) {
          const err2 = {};
          if (vErrors === null) {
            vErrors = [err2];
          } else {
            vErrors.push(err2);
          }
          errors++;
        }
      }
    }
    var _valid1 = _errs10 === errors;
    errors = _errs9;
    if (vErrors !== null) {
      if (_errs9) {
        vErrors.length = _errs9;
      } else {
        vErrors = null;
      }
    }
    if (_valid1) {
      const _errs12 = errors;
      if (data && typeof data == "object" && !Array.isArray(data)) {
        let missing1;
        if (data.reason === void 0 && (missing1 = "reason")) {
          validate25.errors = [
            {
              instancePath,
              schemaPath: "#/allOf/1/then/required",
              keyword: "required",
              params: { missingProperty: missing1 },
              message: "must have required property '" + missing1 + "'",
            },
          ];
          return false;
        }
      }
      var _valid1 = _errs12 === errors;
      valid4 = _valid1;
    }
    if (!valid4) {
      const err3 = {
        instancePath,
        schemaPath: "#/allOf/1/if",
        keyword: "if",
        params: { failingKeyword: "then" },
        message: 'must match "then" schema',
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
      validate25.errors = vErrors;
      return false;
    }
    var valid0 = _errs8 === errors;
  }
  if (errors === 0) {
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing2;
      if (
        (data.value === void 0 && (missing2 = "value")) ||
        (data.unit === void 0 && (missing2 = "unit")) ||
        (data.quality === void 0 && (missing2 = "quality")) ||
        (data.origin === void 0 && (missing2 = "origin")) ||
        (data.sensitivity === void 0 && (missing2 = "sensitivity")) ||
        (data.observedAt === void 0 && (missing2 = "observedAt")) ||
        (data.sourceVersion === void 0 && (missing2 = "sourceVersion"))
      ) {
        validate25.errors = [
          {
            instancePath,
            schemaPath: "#/required",
            keyword: "required",
            params: { missingProperty: missing2 },
            message: "must have required property '" + missing2 + "'",
          },
        ];
        return false;
      } else {
        const _errs13 = errors;
        for (const key0 in data) {
          if (!func2.call(schema8.properties, key0)) {
            validate25.errors = [
              {
                instancePath,
                schemaPath: "#/additionalProperties",
                keyword: "additionalProperties",
                params: { additionalProperty: key0 },
                message: "must NOT have additional properties",
              },
            ];
            return false;
            break;
          }
        }
        if (_errs13 === errors) {
          if (data.value !== void 0) {
            let data3 = data.value;
            const _errs14 = errors;
            if (typeof data3 !== "boolean" && data3 !== null) {
              validate25.errors = [
                {
                  instancePath: instancePath + "/value",
                  schemaPath: "#/properties/value/type",
                  keyword: "type",
                  params: { type: schema8.properties.value.type },
                  message: "must be boolean,null",
                },
              ];
              return false;
            }
            var valid6 = _errs14 === errors;
          } else {
            var valid6 = true;
          }
          if (valid6) {
            if (data.unit !== void 0) {
              let data4 = data.unit;
              const _errs16 = errors;
              if (typeof data4 !== "string" && data4 !== null) {
                validate25.errors = [
                  {
                    instancePath: instancePath + "/unit",
                    schemaPath: "#/properties/unit/type",
                    keyword: "type",
                    params: { type: schema8.properties.unit.type },
                    message: "must be string,null",
                  },
                ];
                return false;
              }
              var valid6 = _errs16 === errors;
            } else {
              var valid6 = true;
            }
            if (valid6) {
              if (data.quality !== void 0) {
                let data5 = data.quality;
                const _errs18 = errors;
                if (
                  !(
                    data5 === "live" ||
                    data5 === "manual" ||
                    data5 === "estimated" ||
                    data5 === "stale" ||
                    data5 === "unavailable"
                  )
                ) {
                  validate25.errors = [
                    {
                      instancePath: instancePath + "/quality",
                      schemaPath: "#/properties/quality/enum",
                      keyword: "enum",
                      params: {
                        allowedValues: schema8.properties.quality.enum,
                      },
                      message: "must be equal to one of the allowed values",
                    },
                  ];
                  return false;
                }
                var valid6 = _errs18 === errors;
              } else {
                var valid6 = true;
              }
              if (valid6) {
                if (data.origin !== void 0) {
                  const _errs19 = errors;
                  if ("simulator" !== data.origin) {
                    validate25.errors = [
                      {
                        instancePath: instancePath + "/origin",
                        schemaPath: "#/properties/origin/const",
                        keyword: "const",
                        params: { allowedValue: "simulator" },
                        message: "must be equal to constant",
                      },
                    ];
                    return false;
                  }
                  var valid6 = _errs19 === errors;
                } else {
                  var valid6 = true;
                }
                if (valid6) {
                  if (data.sensitivity !== void 0) {
                    const _errs20 = errors;
                    if ("public_reference" !== data.sensitivity) {
                      validate25.errors = [
                        {
                          instancePath: instancePath + "/sensitivity",
                          schemaPath: "#/properties/sensitivity/const",
                          keyword: "const",
                          params: { allowedValue: "public_reference" },
                          message: "must be equal to constant",
                        },
                      ];
                      return false;
                    }
                    var valid6 = _errs20 === errors;
                  } else {
                    var valid6 = true;
                  }
                  if (valid6) {
                    if (data.observedAt !== void 0) {
                      let data8 = data.observedAt;
                      const _errs21 = errors;
                      if (errors === _errs21) {
                        if (typeof data8 === "string") {
                          if (!pattern1.test(data8)) {
                            validate25.errors = [
                              {
                                instancePath: instancePath + "/observedAt",
                                schemaPath: "#/properties/observedAt/pattern",
                                keyword: "pattern",
                                params: {
                                  pattern:
                                    "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
                                },
                                message:
                                  'must match pattern "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$"',
                              },
                            ];
                            return false;
                          }
                        } else {
                          validate25.errors = [
                            {
                              instancePath: instancePath + "/observedAt",
                              schemaPath: "#/properties/observedAt/type",
                              keyword: "type",
                              params: { type: "string" },
                              message: "must be string",
                            },
                          ];
                          return false;
                        }
                      }
                      var valid6 = _errs21 === errors;
                    } else {
                      var valid6 = true;
                    }
                    if (valid6) {
                      if (data.sourceVersion !== void 0) {
                        const _errs23 = errors;
                        if ("sc-mfd.synthetic.v1" !== data.sourceVersion) {
                          validate25.errors = [
                            {
                              instancePath: instancePath + "/sourceVersion",
                              schemaPath: "#/properties/sourceVersion/const",
                              keyword: "const",
                              params: { allowedValue: "sc-mfd.synthetic.v1" },
                              message: "must be equal to constant",
                            },
                          ];
                          return false;
                        }
                        var valid6 = _errs23 === errors;
                      } else {
                        var valid6 = true;
                      }
                      if (valid6) {
                        if (data.confidence !== void 0) {
                          let data10 = data.confidence;
                          const _errs24 = errors;
                          if (errors === _errs24) {
                            if (typeof data10 == "number") {
                              if (data10 > 1 || isNaN(data10)) {
                                validate25.errors = [
                                  {
                                    instancePath: instancePath + "/confidence",
                                    schemaPath:
                                      "#/properties/confidence/maximum",
                                    keyword: "maximum",
                                    params: { comparison: "<=", limit: 1 },
                                    message: "must be <= 1",
                                  },
                                ];
                                return false;
                              } else {
                                if (data10 < 0 || isNaN(data10)) {
                                  validate25.errors = [
                                    {
                                      instancePath:
                                        instancePath + "/confidence",
                                      schemaPath:
                                        "#/properties/confidence/minimum",
                                      keyword: "minimum",
                                      params: { comparison: ">=", limit: 0 },
                                      message: "must be >= 0",
                                    },
                                  ];
                                  return false;
                                }
                              }
                            } else {
                              validate25.errors = [
                                {
                                  instancePath: instancePath + "/confidence",
                                  schemaPath: "#/properties/confidence/type",
                                  keyword: "type",
                                  params: { type: "number" },
                                  message: "must be number",
                                },
                              ];
                              return false;
                            }
                          }
                          var valid6 = _errs24 === errors;
                        } else {
                          var valid6 = true;
                        }
                        if (valid6) {
                          if (data.reason !== void 0) {
                            let data11 = data.reason;
                            const _errs26 = errors;
                            if (errors === _errs26) {
                              if (typeof data11 === "string") {
                                if (func4(data11) < 1) {
                                  validate25.errors = [
                                    {
                                      instancePath: instancePath + "/reason",
                                      schemaPath:
                                        "#/properties/reason/minLength",
                                      keyword: "minLength",
                                      params: { limit: 1 },
                                      message:
                                        "must NOT have fewer than 1 characters",
                                    },
                                  ];
                                  return false;
                                }
                              } else {
                                validate25.errors = [
                                  {
                                    instancePath: instancePath + "/reason",
                                    schemaPath: "#/properties/reason/type",
                                    keyword: "type",
                                    params: { type: "string" },
                                    message: "must be string",
                                  },
                                ];
                                return false;
                              }
                            }
                            var valid6 = _errs26 === errors;
                          } else {
                            var valid6 = true;
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    } else {
      validate25.errors = [
        {
          instancePath,
          schemaPath: "#/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object",
        },
      ];
      return false;
    }
  }
  validate25.errors = vErrors;
  return errors === 0;
}
var schema9 = {
  type: "object",
  additionalProperties: false,
  required: [
    "value",
    "unit",
    "quality",
    "origin",
    "sensitivity",
    "observedAt",
    "sourceVersion",
  ],
  properties: {
    value: { type: ["string", "null"] },
    unit: { type: ["string", "null"] },
    quality: { enum: ["live", "manual", "estimated", "stale", "unavailable"] },
    origin: { const: "simulator" },
    sensitivity: { const: "public_reference" },
    observedAt: {
      type: "string",
      pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
    },
    sourceVersion: { const: "sc-mfd.synthetic.v1" },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    reason: { type: "string", minLength: 1 },
  },
  allOf: [
    {
      if: { properties: { quality: { const: "unavailable" } } },
      then: { properties: { value: { type: "null" } }, required: ["reason"] },
    },
    {
      if: { properties: { quality: { const: "stale" } } },
      then: { required: ["reason"] },
    },
  ],
};
function validate32(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data } = {},
) {
  let vErrors = null;
  let errors = 0;
  const _errs1 = errors;
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.quality !== void 0) {
      if ("unavailable" !== data.quality) {
        const err0 = {};
        if (vErrors === null) {
          vErrors = [err0];
        } else {
          vErrors.push(err0);
        }
        errors++;
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  if (_valid0) {
    const _errs5 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing0;
      if (data.reason === void 0 && (missing0 = "reason")) {
        validate32.errors = [
          {
            instancePath,
            schemaPath: "#/allOf/0/then/required",
            keyword: "required",
            params: { missingProperty: missing0 },
            message: "must have required property '" + missing0 + "'",
          },
        ];
        return false;
      } else {
        if (data.value !== void 0) {
          if (data.value !== null) {
            validate32.errors = [
              {
                instancePath: instancePath + "/value",
                schemaPath: "#/allOf/0/then/properties/value/type",
                keyword: "type",
                params: { type: "null" },
                message: "must be null",
              },
            ];
            return false;
          }
        }
      }
    }
    var _valid0 = _errs5 === errors;
    valid1 = _valid0;
  }
  if (!valid1) {
    const err1 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema',
    };
    if (vErrors === null) {
      vErrors = [err1];
    } else {
      vErrors.push(err1);
    }
    errors++;
    validate32.errors = vErrors;
    return false;
  }
  var valid0 = _errs1 === errors;
  if (valid0) {
    const _errs8 = errors;
    const _errs9 = errors;
    let valid4 = true;
    const _errs10 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.quality !== void 0) {
        if ("stale" !== data.quality) {
          const err2 = {};
          if (vErrors === null) {
            vErrors = [err2];
          } else {
            vErrors.push(err2);
          }
          errors++;
        }
      }
    }
    var _valid1 = _errs10 === errors;
    errors = _errs9;
    if (vErrors !== null) {
      if (_errs9) {
        vErrors.length = _errs9;
      } else {
        vErrors = null;
      }
    }
    if (_valid1) {
      const _errs12 = errors;
      if (data && typeof data == "object" && !Array.isArray(data)) {
        let missing1;
        if (data.reason === void 0 && (missing1 = "reason")) {
          validate32.errors = [
            {
              instancePath,
              schemaPath: "#/allOf/1/then/required",
              keyword: "required",
              params: { missingProperty: missing1 },
              message: "must have required property '" + missing1 + "'",
            },
          ];
          return false;
        }
      }
      var _valid1 = _errs12 === errors;
      valid4 = _valid1;
    }
    if (!valid4) {
      const err3 = {
        instancePath,
        schemaPath: "#/allOf/1/if",
        keyword: "if",
        params: { failingKeyword: "then" },
        message: 'must match "then" schema',
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
      validate32.errors = vErrors;
      return false;
    }
    var valid0 = _errs8 === errors;
  }
  if (errors === 0) {
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing2;
      if (
        (data.value === void 0 && (missing2 = "value")) ||
        (data.unit === void 0 && (missing2 = "unit")) ||
        (data.quality === void 0 && (missing2 = "quality")) ||
        (data.origin === void 0 && (missing2 = "origin")) ||
        (data.sensitivity === void 0 && (missing2 = "sensitivity")) ||
        (data.observedAt === void 0 && (missing2 = "observedAt")) ||
        (data.sourceVersion === void 0 && (missing2 = "sourceVersion"))
      ) {
        validate32.errors = [
          {
            instancePath,
            schemaPath: "#/required",
            keyword: "required",
            params: { missingProperty: missing2 },
            message: "must have required property '" + missing2 + "'",
          },
        ];
        return false;
      } else {
        const _errs13 = errors;
        for (const key0 in data) {
          if (!func2.call(schema9.properties, key0)) {
            validate32.errors = [
              {
                instancePath,
                schemaPath: "#/additionalProperties",
                keyword: "additionalProperties",
                params: { additionalProperty: key0 },
                message: "must NOT have additional properties",
              },
            ];
            return false;
            break;
          }
        }
        if (_errs13 === errors) {
          if (data.value !== void 0) {
            let data3 = data.value;
            const _errs14 = errors;
            if (typeof data3 !== "string" && data3 !== null) {
              validate32.errors = [
                {
                  instancePath: instancePath + "/value",
                  schemaPath: "#/properties/value/type",
                  keyword: "type",
                  params: { type: schema9.properties.value.type },
                  message: "must be string,null",
                },
              ];
              return false;
            }
            var valid6 = _errs14 === errors;
          } else {
            var valid6 = true;
          }
          if (valid6) {
            if (data.unit !== void 0) {
              let data4 = data.unit;
              const _errs16 = errors;
              if (typeof data4 !== "string" && data4 !== null) {
                validate32.errors = [
                  {
                    instancePath: instancePath + "/unit",
                    schemaPath: "#/properties/unit/type",
                    keyword: "type",
                    params: { type: schema9.properties.unit.type },
                    message: "must be string,null",
                  },
                ];
                return false;
              }
              var valid6 = _errs16 === errors;
            } else {
              var valid6 = true;
            }
            if (valid6) {
              if (data.quality !== void 0) {
                let data5 = data.quality;
                const _errs18 = errors;
                if (
                  !(
                    data5 === "live" ||
                    data5 === "manual" ||
                    data5 === "estimated" ||
                    data5 === "stale" ||
                    data5 === "unavailable"
                  )
                ) {
                  validate32.errors = [
                    {
                      instancePath: instancePath + "/quality",
                      schemaPath: "#/properties/quality/enum",
                      keyword: "enum",
                      params: {
                        allowedValues: schema9.properties.quality.enum,
                      },
                      message: "must be equal to one of the allowed values",
                    },
                  ];
                  return false;
                }
                var valid6 = _errs18 === errors;
              } else {
                var valid6 = true;
              }
              if (valid6) {
                if (data.origin !== void 0) {
                  const _errs19 = errors;
                  if ("simulator" !== data.origin) {
                    validate32.errors = [
                      {
                        instancePath: instancePath + "/origin",
                        schemaPath: "#/properties/origin/const",
                        keyword: "const",
                        params: { allowedValue: "simulator" },
                        message: "must be equal to constant",
                      },
                    ];
                    return false;
                  }
                  var valid6 = _errs19 === errors;
                } else {
                  var valid6 = true;
                }
                if (valid6) {
                  if (data.sensitivity !== void 0) {
                    const _errs20 = errors;
                    if ("public_reference" !== data.sensitivity) {
                      validate32.errors = [
                        {
                          instancePath: instancePath + "/sensitivity",
                          schemaPath: "#/properties/sensitivity/const",
                          keyword: "const",
                          params: { allowedValue: "public_reference" },
                          message: "must be equal to constant",
                        },
                      ];
                      return false;
                    }
                    var valid6 = _errs20 === errors;
                  } else {
                    var valid6 = true;
                  }
                  if (valid6) {
                    if (data.observedAt !== void 0) {
                      let data8 = data.observedAt;
                      const _errs21 = errors;
                      if (errors === _errs21) {
                        if (typeof data8 === "string") {
                          if (!pattern1.test(data8)) {
                            validate32.errors = [
                              {
                                instancePath: instancePath + "/observedAt",
                                schemaPath: "#/properties/observedAt/pattern",
                                keyword: "pattern",
                                params: {
                                  pattern:
                                    "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$",
                                },
                                message:
                                  'must match pattern "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$"',
                              },
                            ];
                            return false;
                          }
                        } else {
                          validate32.errors = [
                            {
                              instancePath: instancePath + "/observedAt",
                              schemaPath: "#/properties/observedAt/type",
                              keyword: "type",
                              params: { type: "string" },
                              message: "must be string",
                            },
                          ];
                          return false;
                        }
                      }
                      var valid6 = _errs21 === errors;
                    } else {
                      var valid6 = true;
                    }
                    if (valid6) {
                      if (data.sourceVersion !== void 0) {
                        const _errs23 = errors;
                        if ("sc-mfd.synthetic.v1" !== data.sourceVersion) {
                          validate32.errors = [
                            {
                              instancePath: instancePath + "/sourceVersion",
                              schemaPath: "#/properties/sourceVersion/const",
                              keyword: "const",
                              params: { allowedValue: "sc-mfd.synthetic.v1" },
                              message: "must be equal to constant",
                            },
                          ];
                          return false;
                        }
                        var valid6 = _errs23 === errors;
                      } else {
                        var valid6 = true;
                      }
                      if (valid6) {
                        if (data.confidence !== void 0) {
                          let data10 = data.confidence;
                          const _errs24 = errors;
                          if (errors === _errs24) {
                            if (typeof data10 == "number") {
                              if (data10 > 1 || isNaN(data10)) {
                                validate32.errors = [
                                  {
                                    instancePath: instancePath + "/confidence",
                                    schemaPath:
                                      "#/properties/confidence/maximum",
                                    keyword: "maximum",
                                    params: { comparison: "<=", limit: 1 },
                                    message: "must be <= 1",
                                  },
                                ];
                                return false;
                              } else {
                                if (data10 < 0 || isNaN(data10)) {
                                  validate32.errors = [
                                    {
                                      instancePath:
                                        instancePath + "/confidence",
                                      schemaPath:
                                        "#/properties/confidence/minimum",
                                      keyword: "minimum",
                                      params: { comparison: ">=", limit: 0 },
                                      message: "must be >= 0",
                                    },
                                  ];
                                  return false;
                                }
                              }
                            } else {
                              validate32.errors = [
                                {
                                  instancePath: instancePath + "/confidence",
                                  schemaPath: "#/properties/confidence/type",
                                  keyword: "type",
                                  params: { type: "number" },
                                  message: "must be number",
                                },
                              ];
                              return false;
                            }
                          }
                          var valid6 = _errs24 === errors;
                        } else {
                          var valid6 = true;
                        }
                        if (valid6) {
                          if (data.reason !== void 0) {
                            let data11 = data.reason;
                            const _errs26 = errors;
                            if (errors === _errs26) {
                              if (typeof data11 === "string") {
                                if (func4(data11) < 1) {
                                  validate32.errors = [
                                    {
                                      instancePath: instancePath + "/reason",
                                      schemaPath:
                                        "#/properties/reason/minLength",
                                      keyword: "minLength",
                                      params: { limit: 1 },
                                      message:
                                        "must NOT have fewer than 1 characters",
                                    },
                                  ];
                                  return false;
                                }
                              } else {
                                validate32.errors = [
                                  {
                                    instancePath: instancePath + "/reason",
                                    schemaPath: "#/properties/reason/type",
                                    keyword: "type",
                                    params: { type: "string" },
                                    message: "must be string",
                                  },
                                ];
                                return false;
                              }
                            }
                            var valid6 = _errs26 === errors;
                          } else {
                            var valid6 = true;
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    } else {
      validate32.errors = [
        {
          instancePath,
          schemaPath: "#/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object",
        },
      ];
      return false;
    }
  }
  validate32.errors = vErrors;
  return errors === 0;
}
function validate21(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data } = {},
) {
  let vErrors = null;
  let errors = 0;
  if (errors === 0) {
    if (data && typeof data == "object" && !Array.isArray(data)) {
      let missing0;
      if (
        (data.protocolVersion === void 0 && (missing0 = "protocolVersion")) ||
        (data.mode === void 0 && (missing0 = "mode")) ||
        (data.scenario === void 0 && (missing0 = "scenario")) ||
        (data.sessionId === void 0 && (missing0 = "sessionId")) ||
        (data.revision === void 0 && (missing0 = "revision")) ||
        (data.connection === void 0 && (missing0 = "connection")) ||
        (data.game === void 0 && (missing0 = "game")) ||
        (data.actor === void 0 && (missing0 = "actor")) ||
        (data.vehicle === void 0 && (missing0 = "vehicle")) ||
        (data.contract === void 0 && (missing0 = "contract"))
      ) {
        validate21.errors = [
          {
            instancePath,
            schemaPath: "#/required",
            keyword: "required",
            params: { missingProperty: missing0 },
            message: "must have required property '" + missing0 + "'",
          },
        ];
        return false;
      } else {
        const _errs1 = errors;
        for (const key0 in data) {
          if (!func2.call(schema6.properties, key0)) {
            validate21.errors = [
              {
                instancePath,
                schemaPath: "#/additionalProperties",
                keyword: "additionalProperties",
                params: { additionalProperty: key0 },
                message: "must NOT have additional properties",
              },
            ];
            return false;
            break;
          }
        }
        if (_errs1 === errors) {
          if (data.protocolVersion !== void 0) {
            const _errs2 = errors;
            if (1 !== data.protocolVersion) {
              validate21.errors = [
                {
                  instancePath: instancePath + "/protocolVersion",
                  schemaPath: "#/properties/protocolVersion/const",
                  keyword: "const",
                  params: { allowedValue: 1 },
                  message: "must be equal to constant",
                },
              ];
              return false;
            }
            var valid0 = _errs2 === errors;
          } else {
            var valid0 = true;
          }
          if (valid0) {
            if (data.mode !== void 0) {
              const _errs3 = errors;
              if ("simulator" !== data.mode) {
                validate21.errors = [
                  {
                    instancePath: instancePath + "/mode",
                    schemaPath: "#/properties/mode/const",
                    keyword: "const",
                    params: { allowedValue: "simulator" },
                    message: "must be equal to constant",
                  },
                ];
                return false;
              }
              var valid0 = _errs3 === errors;
            } else {
              var valid0 = true;
            }
            if (valid0) {
              if (data.scenario !== void 0) {
                let data2 = data.scenario;
                const _errs4 = errors;
                if (
                  !(
                    data2 === "menu" ||
                    data2 === "on-foot" ||
                    data2 === "eva" ||
                    data2 === "flight" ||
                    data2 === "mining" ||
                    data2 === "quantum" ||
                    data2 === "death" ||
                    data2 === "stale" ||
                    data2 === "reconnect"
                  )
                ) {
                  validate21.errors = [
                    {
                      instancePath: instancePath + "/scenario",
                      schemaPath: "#/properties/scenario/enum",
                      keyword: "enum",
                      params: {
                        allowedValues: schema6.properties.scenario.enum,
                      },
                      message: "must be equal to one of the allowed values",
                    },
                  ];
                  return false;
                }
                var valid0 = _errs4 === errors;
              } else {
                var valid0 = true;
              }
              if (valid0) {
                if (data.sessionId !== void 0) {
                  let data3 = data.sessionId;
                  const _errs5 = errors;
                  if (errors === _errs5) {
                    if (typeof data3 === "string") {
                      if (!pattern0.test(data3)) {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/sessionId",
                            schemaPath: "#/properties/sessionId/pattern",
                            keyword: "pattern",
                            params: { pattern: "^sim-[A-Za-z0-9-]+$" },
                            message: 'must match pattern "^sim-[A-Za-z0-9-]+$"',
                          },
                        ];
                        return false;
                      }
                    } else {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/sessionId",
                          schemaPath: "#/properties/sessionId/type",
                          keyword: "type",
                          params: { type: "string" },
                          message: "must be string",
                        },
                      ];
                      return false;
                    }
                  }
                  var valid0 = _errs5 === errors;
                } else {
                  var valid0 = true;
                }
                if (valid0) {
                  if (data.revision !== void 0) {
                    let data4 = data.revision;
                    const _errs7 = errors;
                    if (
                      !(
                        typeof data4 == "number" &&
                        !(data4 % 1) &&
                        !isNaN(data4)
                      )
                    ) {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/revision",
                          schemaPath: "#/properties/revision/type",
                          keyword: "type",
                          params: { type: "integer" },
                          message: "must be integer",
                        },
                      ];
                      return false;
                    }
                    if (errors === _errs7) {
                      if (typeof data4 == "number") {
                        if (data4 < 0 || isNaN(data4)) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/revision",
                              schemaPath: "#/properties/revision/minimum",
                              keyword: "minimum",
                              params: { comparison: ">=", limit: 0 },
                              message: "must be >= 0",
                            },
                          ];
                          return false;
                        }
                      }
                    }
                    var valid0 = _errs7 === errors;
                  } else {
                    var valid0 = true;
                  }
                  if (valid0) {
                    if (data.connection !== void 0) {
                      let data5 = data.connection;
                      const _errs9 = errors;
                      if (
                        !(
                          data5 === "simulator" ||
                          data5 === "stale" ||
                          data5 === "offline" ||
                          data5 === "connecting"
                        )
                      ) {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/connection",
                            schemaPath: "#/properties/connection/enum",
                            keyword: "enum",
                            params: {
                              allowedValues: schema6.properties.connection.enum,
                            },
                            message:
                              "must be equal to one of the allowed values",
                          },
                        ];
                        return false;
                      }
                      var valid0 = _errs9 === errors;
                    } else {
                      var valid0 = true;
                    }
                    if (valid0) {
                      if (data.game !== void 0) {
                        let data6 = data.game;
                        const _errs10 = errors;
                        if (
                          !(
                            data6 === "menu" ||
                            data6 === "on-foot" ||
                            data6 === "eva" ||
                            data6 === "seated" ||
                            data6 === "dead"
                          )
                        ) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/game",
                              schemaPath: "#/properties/game/enum",
                              keyword: "enum",
                              params: {
                                allowedValues: schema6.properties.game.enum,
                              },
                              message:
                                "must be equal to one of the allowed values",
                            },
                          ];
                          return false;
                        }
                        var valid0 = _errs10 === errors;
                      } else {
                        var valid0 = true;
                      }
                      if (valid0) {
                        if (data.actor !== void 0) {
                          let data7 = data.actor;
                          const _errs11 = errors;
                          const _errs12 = errors;
                          let valid1 = false;
                          const _errs13 = errors;
                          if (errors === _errs13) {
                            if (
                              data7 &&
                              typeof data7 == "object" &&
                              !Array.isArray(data7)
                            ) {
                              let missing1;
                              if (
                                (data7.health === void 0 &&
                                  (missing1 = "health")) ||
                                (data7.oxygen === void 0 &&
                                  (missing1 = "oxygen")) ||
                                (data7.alive === void 0 && (missing1 = "alive"))
                              ) {
                                const err0 = {
                                  instancePath: instancePath + "/actor",
                                  schemaPath:
                                    "#/properties/actor/anyOf/0/required",
                                  keyword: "required",
                                  params: { missingProperty: missing1 },
                                  message:
                                    "must have required property '" +
                                    missing1 +
                                    "'",
                                };
                                if (vErrors === null) {
                                  vErrors = [err0];
                                } else {
                                  vErrors.push(err0);
                                }
                                errors++;
                              } else {
                                const _errs15 = errors;
                                for (const key1 in data7) {
                                  if (
                                    !(
                                      key1 === "health" ||
                                      key1 === "oxygen" ||
                                      key1 === "alive"
                                    )
                                  ) {
                                    const err1 = {
                                      instancePath: instancePath + "/actor",
                                      schemaPath:
                                        "#/properties/actor/anyOf/0/additionalProperties",
                                      keyword: "additionalProperties",
                                      params: { additionalProperty: key1 },
                                      message:
                                        "must NOT have additional properties",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err1];
                                    } else {
                                      vErrors.push(err1);
                                    }
                                    errors++;
                                    break;
                                  }
                                }
                                if (_errs15 === errors) {
                                  if (data7.health !== void 0) {
                                    const _errs16 = errors;
                                    if (
                                      !validate22(data7.health, {
                                        instancePath:
                                          instancePath + "/actor/health",
                                        parentData: data7,
                                        parentDataProperty: "health",
                                        rootData,
                                      })
                                    ) {
                                      vErrors =
                                        vErrors === null
                                          ? validate22.errors
                                          : vErrors.concat(validate22.errors);
                                      errors = vErrors.length;
                                    }
                                    var valid2 = _errs16 === errors;
                                  } else {
                                    var valid2 = true;
                                  }
                                  if (valid2) {
                                    if (data7.oxygen !== void 0) {
                                      const _errs17 = errors;
                                      if (
                                        !validate22(data7.oxygen, {
                                          instancePath:
                                            instancePath + "/actor/oxygen",
                                          parentData: data7,
                                          parentDataProperty: "oxygen",
                                          rootData,
                                        })
                                      ) {
                                        vErrors =
                                          vErrors === null
                                            ? validate22.errors
                                            : vErrors.concat(validate22.errors);
                                        errors = vErrors.length;
                                      }
                                      var valid2 = _errs17 === errors;
                                    } else {
                                      var valid2 = true;
                                    }
                                    if (valid2) {
                                      if (data7.alive !== void 0) {
                                        const _errs18 = errors;
                                        if (
                                          !validate25(data7.alive, {
                                            instancePath:
                                              instancePath + "/actor/alive",
                                            parentData: data7,
                                            parentDataProperty: "alive",
                                            rootData,
                                          })
                                        ) {
                                          vErrors =
                                            vErrors === null
                                              ? validate25.errors
                                              : vErrors.concat(
                                                  validate25.errors,
                                                );
                                          errors = vErrors.length;
                                        }
                                        var valid2 = _errs18 === errors;
                                      } else {
                                        var valid2 = true;
                                      }
                                    }
                                  }
                                }
                              }
                            } else {
                              const err2 = {
                                instancePath: instancePath + "/actor",
                                schemaPath: "#/properties/actor/anyOf/0/type",
                                keyword: "type",
                                params: { type: "object" },
                                message: "must be object",
                              };
                              if (vErrors === null) {
                                vErrors = [err2];
                              } else {
                                vErrors.push(err2);
                              }
                              errors++;
                            }
                          }
                          var _valid0 = _errs13 === errors;
                          valid1 = valid1 || _valid0;
                          if (!valid1) {
                            const _errs19 = errors;
                            if (data7 !== null) {
                              const err3 = {
                                instancePath: instancePath + "/actor",
                                schemaPath: "#/properties/actor/anyOf/1/type",
                                keyword: "type",
                                params: { type: "null" },
                                message: "must be null",
                              };
                              if (vErrors === null) {
                                vErrors = [err3];
                              } else {
                                vErrors.push(err3);
                              }
                              errors++;
                            }
                            var _valid0 = _errs19 === errors;
                            valid1 = valid1 || _valid0;
                          }
                          if (!valid1) {
                            const err4 = {
                              instancePath: instancePath + "/actor",
                              schemaPath: "#/properties/actor/anyOf",
                              keyword: "anyOf",
                              params: {},
                              message: "must match a schema in anyOf",
                            };
                            if (vErrors === null) {
                              vErrors = [err4];
                            } else {
                              vErrors.push(err4);
                            }
                            errors++;
                            validate21.errors = vErrors;
                            return false;
                          } else {
                            errors = _errs12;
                            if (vErrors !== null) {
                              if (_errs12) {
                                vErrors.length = _errs12;
                              } else {
                                vErrors = null;
                              }
                            }
                          }
                          var valid0 = _errs11 === errors;
                        } else {
                          var valid0 = true;
                        }
                        if (valid0) {
                          if (data.vehicle !== void 0) {
                            let data11 = data.vehicle;
                            const _errs21 = errors;
                            const _errs22 = errors;
                            let valid3 = false;
                            const _errs23 = errors;
                            if (errors === _errs23) {
                              if (
                                data11 &&
                                typeof data11 == "object" &&
                                !Array.isArray(data11)
                              ) {
                                let missing2;
                                if (
                                  (data11.speed === void 0 &&
                                    (missing2 = "speed")) ||
                                  (data11.altitude === void 0 &&
                                    (missing2 = "altitude")) ||
                                  (data11.fuel === void 0 &&
                                    (missing2 = "fuel")) ||
                                  (data11.shield === void 0 &&
                                    (missing2 = "shield")) ||
                                  (data11.gearDeployed === void 0 &&
                                    (missing2 = "gearDeployed"))
                                ) {
                                  const err5 = {
                                    instancePath: instancePath + "/vehicle",
                                    schemaPath:
                                      "#/properties/vehicle/anyOf/0/required",
                                    keyword: "required",
                                    params: { missingProperty: missing2 },
                                    message:
                                      "must have required property '" +
                                      missing2 +
                                      "'",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err5];
                                  } else {
                                    vErrors.push(err5);
                                  }
                                  errors++;
                                } else {
                                  const _errs25 = errors;
                                  for (const key2 in data11) {
                                    if (
                                      !(
                                        key2 === "speed" ||
                                        key2 === "altitude" ||
                                        key2 === "fuel" ||
                                        key2 === "shield" ||
                                        key2 === "gearDeployed"
                                      )
                                    ) {
                                      const err6 = {
                                        instancePath: instancePath + "/vehicle",
                                        schemaPath:
                                          "#/properties/vehicle/anyOf/0/additionalProperties",
                                        keyword: "additionalProperties",
                                        params: { additionalProperty: key2 },
                                        message:
                                          "must NOT have additional properties",
                                      };
                                      if (vErrors === null) {
                                        vErrors = [err6];
                                      } else {
                                        vErrors.push(err6);
                                      }
                                      errors++;
                                      break;
                                    }
                                  }
                                  if (_errs25 === errors) {
                                    if (data11.speed !== void 0) {
                                      const _errs26 = errors;
                                      if (
                                        !validate22(data11.speed, {
                                          instancePath:
                                            instancePath + "/vehicle/speed",
                                          parentData: data11,
                                          parentDataProperty: "speed",
                                          rootData,
                                        })
                                      ) {
                                        vErrors =
                                          vErrors === null
                                            ? validate22.errors
                                            : vErrors.concat(validate22.errors);
                                        errors = vErrors.length;
                                      }
                                      var valid4 = _errs26 === errors;
                                    } else {
                                      var valid4 = true;
                                    }
                                    if (valid4) {
                                      if (data11.altitude !== void 0) {
                                        const _errs27 = errors;
                                        if (
                                          !validate22(data11.altitude, {
                                            instancePath:
                                              instancePath +
                                              "/vehicle/altitude",
                                            parentData: data11,
                                            parentDataProperty: "altitude",
                                            rootData,
                                          })
                                        ) {
                                          vErrors =
                                            vErrors === null
                                              ? validate22.errors
                                              : vErrors.concat(
                                                  validate22.errors,
                                                );
                                          errors = vErrors.length;
                                        }
                                        var valid4 = _errs27 === errors;
                                      } else {
                                        var valid4 = true;
                                      }
                                      if (valid4) {
                                        if (data11.fuel !== void 0) {
                                          const _errs28 = errors;
                                          if (
                                            !validate22(data11.fuel, {
                                              instancePath:
                                                instancePath + "/vehicle/fuel",
                                              parentData: data11,
                                              parentDataProperty: "fuel",
                                              rootData,
                                            })
                                          ) {
                                            vErrors =
                                              vErrors === null
                                                ? validate22.errors
                                                : vErrors.concat(
                                                    validate22.errors,
                                                  );
                                            errors = vErrors.length;
                                          }
                                          var valid4 = _errs28 === errors;
                                        } else {
                                          var valid4 = true;
                                        }
                                        if (valid4) {
                                          if (data11.shield !== void 0) {
                                            const _errs29 = errors;
                                            if (
                                              !validate22(data11.shield, {
                                                instancePath:
                                                  instancePath +
                                                  "/vehicle/shield",
                                                parentData: data11,
                                                parentDataProperty: "shield",
                                                rootData,
                                              })
                                            ) {
                                              vErrors =
                                                vErrors === null
                                                  ? validate22.errors
                                                  : vErrors.concat(
                                                      validate22.errors,
                                                    );
                                              errors = vErrors.length;
                                            }
                                            var valid4 = _errs29 === errors;
                                          } else {
                                            var valid4 = true;
                                          }
                                          if (valid4) {
                                            if (
                                              data11.gearDeployed !== void 0
                                            ) {
                                              const _errs30 = errors;
                                              if (
                                                !validate25(
                                                  data11.gearDeployed,
                                                  {
                                                    instancePath:
                                                      instancePath +
                                                      "/vehicle/gearDeployed",
                                                    parentData: data11,
                                                    parentDataProperty:
                                                      "gearDeployed",
                                                    rootData,
                                                  },
                                                )
                                              ) {
                                                vErrors =
                                                  vErrors === null
                                                    ? validate25.errors
                                                    : vErrors.concat(
                                                        validate25.errors,
                                                      );
                                                errors = vErrors.length;
                                              }
                                              var valid4 = _errs30 === errors;
                                            } else {
                                              var valid4 = true;
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              } else {
                                const err7 = {
                                  instancePath: instancePath + "/vehicle",
                                  schemaPath:
                                    "#/properties/vehicle/anyOf/0/type",
                                  keyword: "type",
                                  params: { type: "object" },
                                  message: "must be object",
                                };
                                if (vErrors === null) {
                                  vErrors = [err7];
                                } else {
                                  vErrors.push(err7);
                                }
                                errors++;
                              }
                            }
                            var _valid1 = _errs23 === errors;
                            valid3 = valid3 || _valid1;
                            if (!valid3) {
                              const _errs31 = errors;
                              if (data11 !== null) {
                                const err8 = {
                                  instancePath: instancePath + "/vehicle",
                                  schemaPath:
                                    "#/properties/vehicle/anyOf/1/type",
                                  keyword: "type",
                                  params: { type: "null" },
                                  message: "must be null",
                                };
                                if (vErrors === null) {
                                  vErrors = [err8];
                                } else {
                                  vErrors.push(err8);
                                }
                                errors++;
                              }
                              var _valid1 = _errs31 === errors;
                              valid3 = valid3 || _valid1;
                            }
                            if (!valid3) {
                              const err9 = {
                                instancePath: instancePath + "/vehicle",
                                schemaPath: "#/properties/vehicle/anyOf",
                                keyword: "anyOf",
                                params: {},
                                message: "must match a schema in anyOf",
                              };
                              if (vErrors === null) {
                                vErrors = [err9];
                              } else {
                                vErrors.push(err9);
                              }
                              errors++;
                              validate21.errors = vErrors;
                              return false;
                            } else {
                              errors = _errs22;
                              if (vErrors !== null) {
                                if (_errs22) {
                                  vErrors.length = _errs22;
                                } else {
                                  vErrors = null;
                                }
                              }
                            }
                            var valid0 = _errs21 === errors;
                          } else {
                            var valid0 = true;
                          }
                          if (valid0) {
                            if (data.contract !== void 0) {
                              const _errs33 = errors;
                              if (
                                !validate32(data.contract, {
                                  instancePath: instancePath + "/contract",
                                  parentData: data,
                                  parentDataProperty: "contract",
                                  rootData,
                                })
                              ) {
                                vErrors =
                                  vErrors === null
                                    ? validate32.errors
                                    : vErrors.concat(validate32.errors);
                                errors = vErrors.length;
                              }
                              var valid0 = _errs33 === errors;
                            } else {
                              var valid0 = true;
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    } else {
      validate21.errors = [
        {
          instancePath,
          schemaPath: "#/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object",
        },
      ];
      return false;
    }
  }
  validate21.errors = vErrors;
  return errors === 0;
}
export { validator_default as default, validate };
