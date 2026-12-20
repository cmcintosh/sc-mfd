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
var func2 = require_ucs2length().default;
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
        (data.requestId === void 0 && (missing0 = "requestId")) ||
        (data.sessionId === void 0 && (missing0 = "sessionId")) ||
        (data.actionId === void 0 && (missing0 = "actionId")) ||
        (data.createdAt === void 0 && (missing0 = "createdAt")) ||
        (data.expiresAt === void 0 && (missing0 = "expiresAt"))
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
          if (
            !(
              key0 === "protocolVersion" ||
              key0 === "requestId" ||
              key0 === "sessionId" ||
              key0 === "actionId" ||
              key0 === "createdAt" ||
              key0 === "expiresAt" ||
              key0 === "holdMs" ||
              key0 === "confirmationId"
            )
          ) {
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
            if (data.requestId !== void 0) {
              let data1 = data.requestId;
              const _errs3 = errors;
              if (errors === _errs3) {
                if (typeof data1 === "string") {
                  if (func2(data1) > 128) {
                    validate21.errors = [
                      {
                        instancePath: instancePath + "/requestId",
                        schemaPath: "#/properties/requestId/maxLength",
                        keyword: "maxLength",
                        params: { limit: 128 },
                        message: "must NOT have more than 128 characters",
                      },
                    ];
                    return false;
                  } else {
                    if (func2(data1) < 1) {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/requestId",
                          schemaPath: "#/properties/requestId/minLength",
                          keyword: "minLength",
                          params: { limit: 1 },
                          message: "must NOT have fewer than 1 characters",
                        },
                      ];
                      return false;
                    }
                  }
                } else {
                  validate21.errors = [
                    {
                      instancePath: instancePath + "/requestId",
                      schemaPath: "#/properties/requestId/type",
                      keyword: "type",
                      params: { type: "string" },
                      message: "must be string",
                    },
                  ];
                  return false;
                }
              }
              var valid0 = _errs3 === errors;
            } else {
              var valid0 = true;
            }
            if (valid0) {
              if (data.sessionId !== void 0) {
                let data2 = data.sessionId;
                const _errs5 = errors;
                if (errors === _errs5) {
                  if (typeof data2 === "string") {
                    if (func2(data2) > 128) {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/sessionId",
                          schemaPath: "#/properties/sessionId/maxLength",
                          keyword: "maxLength",
                          params: { limit: 128 },
                          message: "must NOT have more than 128 characters",
                        },
                      ];
                      return false;
                    } else {
                      if (func2(data2) < 1) {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/sessionId",
                            schemaPath: "#/properties/sessionId/minLength",
                            keyword: "minLength",
                            params: { limit: 1 },
                            message: "must NOT have fewer than 1 characters",
                          },
                        ];
                        return false;
                      }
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
                if (data.actionId !== void 0) {
                  let data3 = data.actionId;
                  const _errs7 = errors;
                  if (errors === _errs7) {
                    if (typeof data3 === "string") {
                      if (func2(data3) > 128) {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/actionId",
                            schemaPath: "#/properties/actionId/maxLength",
                            keyword: "maxLength",
                            params: { limit: 128 },
                            message: "must NOT have more than 128 characters",
                          },
                        ];
                        return false;
                      } else {
                        if (func2(data3) < 1) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/actionId",
                              schemaPath: "#/properties/actionId/minLength",
                              keyword: "minLength",
                              params: { limit: 1 },
                              message: "must NOT have fewer than 1 characters",
                            },
                          ];
                          return false;
                        }
                      }
                    } else {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/actionId",
                          schemaPath: "#/properties/actionId/type",
                          keyword: "type",
                          params: { type: "string" },
                          message: "must be string",
                        },
                      ];
                      return false;
                    }
                  }
                  var valid0 = _errs7 === errors;
                } else {
                  var valid0 = true;
                }
                if (valid0) {
                  if (data.createdAt !== void 0) {
                    let data4 = data.createdAt;
                    const _errs9 = errors;
                    if (errors === _errs9) {
                      if (typeof data4 === "string") {
                        if (func2(data4) < 1) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/createdAt",
                              schemaPath: "#/properties/createdAt/minLength",
                              keyword: "minLength",
                              params: { limit: 1 },
                              message: "must NOT have fewer than 1 characters",
                            },
                          ];
                          return false;
                        }
                      } else {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/createdAt",
                            schemaPath: "#/properties/createdAt/type",
                            keyword: "type",
                            params: { type: "string" },
                            message: "must be string",
                          },
                        ];
                        return false;
                      }
                    }
                    var valid0 = _errs9 === errors;
                  } else {
                    var valid0 = true;
                  }
                  if (valid0) {
                    if (data.expiresAt !== void 0) {
                      let data5 = data.expiresAt;
                      const _errs11 = errors;
                      if (errors === _errs11) {
                        if (typeof data5 === "string") {
                          if (func2(data5) < 1) {
                            validate21.errors = [
                              {
                                instancePath: instancePath + "/expiresAt",
                                schemaPath: "#/properties/expiresAt/minLength",
                                keyword: "minLength",
                                params: { limit: 1 },
                                message:
                                  "must NOT have fewer than 1 characters",
                              },
                            ];
                            return false;
                          }
                        } else {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/expiresAt",
                              schemaPath: "#/properties/expiresAt/type",
                              keyword: "type",
                              params: { type: "string" },
                              message: "must be string",
                            },
                          ];
                          return false;
                        }
                      }
                      var valid0 = _errs11 === errors;
                    } else {
                      var valid0 = true;
                    }
                    if (valid0) {
                      if (data.holdMs !== void 0) {
                        let data6 = data.holdMs;
                        const _errs13 = errors;
                        if (
                          !(
                            typeof data6 == "number" &&
                            !(data6 % 1) &&
                            !isNaN(data6)
                          )
                        ) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/holdMs",
                              schemaPath: "#/properties/holdMs/type",
                              keyword: "type",
                              params: { type: "integer" },
                              message: "must be integer",
                            },
                          ];
                          return false;
                        }
                        if (errors === _errs13) {
                          if (typeof data6 == "number") {
                            if (data6 > 1e4 || isNaN(data6)) {
                              validate21.errors = [
                                {
                                  instancePath: instancePath + "/holdMs",
                                  schemaPath: "#/properties/holdMs/maximum",
                                  keyword: "maximum",
                                  params: { comparison: "<=", limit: 1e4 },
                                  message: "must be <= 10000",
                                },
                              ];
                              return false;
                            } else {
                              if (data6 < 0 || isNaN(data6)) {
                                validate21.errors = [
                                  {
                                    instancePath: instancePath + "/holdMs",
                                    schemaPath: "#/properties/holdMs/minimum",
                                    keyword: "minimum",
                                    params: { comparison: ">=", limit: 0 },
                                    message: "must be >= 0",
                                  },
                                ];
                                return false;
                              }
                            }
                          }
                        }
                        var valid0 = _errs13 === errors;
                      } else {
                        var valid0 = true;
                      }
                      if (valid0) {
                        if (data.confirmationId !== void 0) {
                          let data7 = data.confirmationId;
                          const _errs15 = errors;
                          if (errors === _errs15) {
                            if (typeof data7 === "string") {
                              if (func2(data7) < 1) {
                                validate21.errors = [
                                  {
                                    instancePath:
                                      instancePath + "/confirmationId",
                                    schemaPath:
                                      "#/properties/confirmationId/minLength",
                                    keyword: "minLength",
                                    params: { limit: 1 },
                                    message:
                                      "must NOT have fewer than 1 characters",
                                  },
                                ];
                                return false;
                              }
                            } else {
                              validate21.errors = [
                                {
                                  instancePath:
                                    instancePath + "/confirmationId",
                                  schemaPath:
                                    "#/properties/confirmationId/type",
                                  keyword: "type",
                                  params: { type: "string" },
                                  message: "must be string",
                                },
                              ];
                              return false;
                            }
                          }
                          var valid0 = _errs15 === errors;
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
