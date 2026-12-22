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
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "ContactsSnapshot",
  type: "object",
  additionalProperties: false,
  required: ["protocolVersion", "revision", "contacts"],
  properties: {
    protocolVersion: { const: 1 },
    revision: { type: "integer", minimum: 0, maximum: 9007199254740991 },
    contacts: {
      type: "array",
      maxItems: 500,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "handle", "displayName", "standing", "notes"],
        properties: {
          id: { type: "string", pattern: "^[1-9][0-9]{0,18}$", maxLength: 19 },
          handle: { type: "string", minLength: 1, maxLength: 80 },
          displayName: { type: "string", maxLength: 100 },
          standing: { enum: ["friendly", "neutral", "hostile"] },
          notes: { type: "string", maxLength: 2e3 },
        },
      },
    },
  },
};
var func2 = require_ucs2length().default;
var pattern0 = new RegExp("^[1-9][0-9]{0,18}$", "u");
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
        (data.revision === void 0 && (missing0 = "revision")) ||
        (data.contacts === void 0 && (missing0 = "contacts"))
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
              key0 === "revision" ||
              key0 === "contacts"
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
            if (data.revision !== void 0) {
              let data1 = data.revision;
              const _errs3 = errors;
              if (
                !(typeof data1 == "number" && !(data1 % 1) && !isNaN(data1))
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
              if (errors === _errs3) {
                if (typeof data1 == "number") {
                  if (data1 > 9007199254740991 || isNaN(data1)) {
                    validate21.errors = [
                      {
                        instancePath: instancePath + "/revision",
                        schemaPath: "#/properties/revision/maximum",
                        keyword: "maximum",
                        params: { comparison: "<=", limit: 9007199254740991 },
                        message: "must be <= 9007199254740991",
                      },
                    ];
                    return false;
                  } else {
                    if (data1 < 0 || isNaN(data1)) {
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
              }
              var valid0 = _errs3 === errors;
            } else {
              var valid0 = true;
            }
            if (valid0) {
              if (data.contacts !== void 0) {
                let data2 = data.contacts;
                const _errs5 = errors;
                if (errors === _errs5) {
                  if (Array.isArray(data2)) {
                    if (data2.length > 500) {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/contacts",
                          schemaPath: "#/properties/contacts/maxItems",
                          keyword: "maxItems",
                          params: { limit: 500 },
                          message: "must NOT have more than 500 items",
                        },
                      ];
                      return false;
                    } else {
                      var valid1 = true;
                      const len0 = data2.length;
                      for (let i0 = 0; i0 < len0; i0++) {
                        let data3 = data2[i0];
                        const _errs7 = errors;
                        if (errors === _errs7) {
                          if (
                            data3 &&
                            typeof data3 == "object" &&
                            !Array.isArray(data3)
                          ) {
                            let missing1;
                            if (
                              (data3.id === void 0 && (missing1 = "id")) ||
                              (data3.handle === void 0 &&
                                (missing1 = "handle")) ||
                              (data3.displayName === void 0 &&
                                (missing1 = "displayName")) ||
                              (data3.standing === void 0 &&
                                (missing1 = "standing")) ||
                              (data3.notes === void 0 && (missing1 = "notes"))
                            ) {
                              validate21.errors = [
                                {
                                  instancePath:
                                    instancePath + "/contacts/" + i0,
                                  schemaPath:
                                    "#/properties/contacts/items/required",
                                  keyword: "required",
                                  params: { missingProperty: missing1 },
                                  message:
                                    "must have required property '" +
                                    missing1 +
                                    "'",
                                },
                              ];
                              return false;
                            } else {
                              const _errs9 = errors;
                              for (const key1 in data3) {
                                if (
                                  !(
                                    key1 === "id" ||
                                    key1 === "handle" ||
                                    key1 === "displayName" ||
                                    key1 === "standing" ||
                                    key1 === "notes"
                                  )
                                ) {
                                  validate21.errors = [
                                    {
                                      instancePath:
                                        instancePath + "/contacts/" + i0,
                                      schemaPath:
                                        "#/properties/contacts/items/additionalProperties",
                                      keyword: "additionalProperties",
                                      params: { additionalProperty: key1 },
                                      message:
                                        "must NOT have additional properties",
                                    },
                                  ];
                                  return false;
                                  break;
                                }
                              }
                              if (_errs9 === errors) {
                                if (data3.id !== void 0) {
                                  let data4 = data3.id;
                                  const _errs10 = errors;
                                  if (errors === _errs10) {
                                    if (typeof data4 === "string") {
                                      if (func2(data4) > 19) {
                                        validate21.errors = [
                                          {
                                            instancePath:
                                              instancePath +
                                              "/contacts/" +
                                              i0 +
                                              "/id",
                                            schemaPath:
                                              "#/properties/contacts/items/properties/id/maxLength",
                                            keyword: "maxLength",
                                            params: { limit: 19 },
                                            message:
                                              "must NOT have more than 19 characters",
                                          },
                                        ];
                                        return false;
                                      } else {
                                        if (!pattern0.test(data4)) {
                                          validate21.errors = [
                                            {
                                              instancePath:
                                                instancePath +
                                                "/contacts/" +
                                                i0 +
                                                "/id",
                                              schemaPath:
                                                "#/properties/contacts/items/properties/id/pattern",
                                              keyword: "pattern",
                                              params: {
                                                pattern: "^[1-9][0-9]{0,18}$",
                                              },
                                              message:
                                                'must match pattern "^[1-9][0-9]{0,18}$"',
                                            },
                                          ];
                                          return false;
                                        }
                                      }
                                    } else {
                                      validate21.errors = [
                                        {
                                          instancePath:
                                            instancePath +
                                            "/contacts/" +
                                            i0 +
                                            "/id",
                                          schemaPath:
                                            "#/properties/contacts/items/properties/id/type",
                                          keyword: "type",
                                          params: { type: "string" },
                                          message: "must be string",
                                        },
                                      ];
                                      return false;
                                    }
                                  }
                                  var valid2 = _errs10 === errors;
                                } else {
                                  var valid2 = true;
                                }
                                if (valid2) {
                                  if (data3.handle !== void 0) {
                                    let data5 = data3.handle;
                                    const _errs12 = errors;
                                    if (errors === _errs12) {
                                      if (typeof data5 === "string") {
                                        if (func2(data5) > 80) {
                                          validate21.errors = [
                                            {
                                              instancePath:
                                                instancePath +
                                                "/contacts/" +
                                                i0 +
                                                "/handle",
                                              schemaPath:
                                                "#/properties/contacts/items/properties/handle/maxLength",
                                              keyword: "maxLength",
                                              params: { limit: 80 },
                                              message:
                                                "must NOT have more than 80 characters",
                                            },
                                          ];
                                          return false;
                                        } else {
                                          if (func2(data5) < 1) {
                                            validate21.errors = [
                                              {
                                                instancePath:
                                                  instancePath +
                                                  "/contacts/" +
                                                  i0 +
                                                  "/handle",
                                                schemaPath:
                                                  "#/properties/contacts/items/properties/handle/minLength",
                                                keyword: "minLength",
                                                params: { limit: 1 },
                                                message:
                                                  "must NOT have fewer than 1 characters",
                                              },
                                            ];
                                            return false;
                                          }
                                        }
                                      } else {
                                        validate21.errors = [
                                          {
                                            instancePath:
                                              instancePath +
                                              "/contacts/" +
                                              i0 +
                                              "/handle",
                                            schemaPath:
                                              "#/properties/contacts/items/properties/handle/type",
                                            keyword: "type",
                                            params: { type: "string" },
                                            message: "must be string",
                                          },
                                        ];
                                        return false;
                                      }
                                    }
                                    var valid2 = _errs12 === errors;
                                  } else {
                                    var valid2 = true;
                                  }
                                  if (valid2) {
                                    if (data3.displayName !== void 0) {
                                      let data6 = data3.displayName;
                                      const _errs14 = errors;
                                      if (errors === _errs14) {
                                        if (typeof data6 === "string") {
                                          if (func2(data6) > 100) {
                                            validate21.errors = [
                                              {
                                                instancePath:
                                                  instancePath +
                                                  "/contacts/" +
                                                  i0 +
                                                  "/displayName",
                                                schemaPath:
                                                  "#/properties/contacts/items/properties/displayName/maxLength",
                                                keyword: "maxLength",
                                                params: { limit: 100 },
                                                message:
                                                  "must NOT have more than 100 characters",
                                              },
                                            ];
                                            return false;
                                          }
                                        } else {
                                          validate21.errors = [
                                            {
                                              instancePath:
                                                instancePath +
                                                "/contacts/" +
                                                i0 +
                                                "/displayName",
                                              schemaPath:
                                                "#/properties/contacts/items/properties/displayName/type",
                                              keyword: "type",
                                              params: { type: "string" },
                                              message: "must be string",
                                            },
                                          ];
                                          return false;
                                        }
                                      }
                                      var valid2 = _errs14 === errors;
                                    } else {
                                      var valid2 = true;
                                    }
                                    if (valid2) {
                                      if (data3.standing !== void 0) {
                                        let data7 = data3.standing;
                                        const _errs16 = errors;
                                        if (
                                          !(
                                            data7 === "friendly" ||
                                            data7 === "neutral" ||
                                            data7 === "hostile"
                                          )
                                        ) {
                                          validate21.errors = [
                                            {
                                              instancePath:
                                                instancePath +
                                                "/contacts/" +
                                                i0 +
                                                "/standing",
                                              schemaPath:
                                                "#/properties/contacts/items/properties/standing/enum",
                                              keyword: "enum",
                                              params: {
                                                allowedValues:
                                                  schema6.properties.contacts
                                                    .items.properties.standing
                                                    .enum,
                                              },
                                              message:
                                                "must be equal to one of the allowed values",
                                            },
                                          ];
                                          return false;
                                        }
                                        var valid2 = _errs16 === errors;
                                      } else {
                                        var valid2 = true;
                                      }
                                      if (valid2) {
                                        if (data3.notes !== void 0) {
                                          let data8 = data3.notes;
                                          const _errs17 = errors;
                                          if (errors === _errs17) {
                                            if (typeof data8 === "string") {
                                              if (func2(data8) > 2e3) {
                                                validate21.errors = [
                                                  {
                                                    instancePath:
                                                      instancePath +
                                                      "/contacts/" +
                                                      i0 +
                                                      "/notes",
                                                    schemaPath:
                                                      "#/properties/contacts/items/properties/notes/maxLength",
                                                    keyword: "maxLength",
                                                    params: { limit: 2e3 },
                                                    message:
                                                      "must NOT have more than 2000 characters",
                                                  },
                                                ];
                                                return false;
                                              }
                                            } else {
                                              validate21.errors = [
                                                {
                                                  instancePath:
                                                    instancePath +
                                                    "/contacts/" +
                                                    i0 +
                                                    "/notes",
                                                  schemaPath:
                                                    "#/properties/contacts/items/properties/notes/type",
                                                  keyword: "type",
                                                  params: { type: "string" },
                                                  message: "must be string",
                                                },
                                              ];
                                              return false;
                                            }
                                          }
                                          var valid2 = _errs17 === errors;
                                        } else {
                                          var valid2 = true;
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
                                instancePath: instancePath + "/contacts/" + i0,
                                schemaPath: "#/properties/contacts/items/type",
                                keyword: "type",
                                params: { type: "object" },
                                message: "must be object",
                              },
                            ];
                            return false;
                          }
                        }
                        var valid1 = _errs7 === errors;
                        if (!valid1) {
                          break;
                        }
                      }
                    }
                  } else {
                    validate21.errors = [
                      {
                        instancePath: instancePath + "/contacts",
                        schemaPath: "#/properties/contacts/type",
                        keyword: "type",
                        params: { type: "array" },
                        message: "must be array",
                      },
                    ];
                    return false;
                  }
                }
                var valid0 = _errs5 === errors;
              } else {
                var valid0 = true;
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
