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
  title: "ContactsRequest",
  type: "object",
  additionalProperties: false,
  required: ["protocolVersion", "expectedRevision", "mutation"],
  properties: {
    protocolVersion: { const: 1 },
    expectedRevision: {
      type: "integer",
      minimum: 0,
      maximum: 9007199254740991,
    },
    mutation: {
      oneOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["kind", "handle", "displayName", "standing", "notes"],
          properties: {
            kind: { const: "create" },
            handle: { type: "string", minLength: 1, maxLength: 80 },
            displayName: { type: "string", maxLength: 100 },
            standing: { enum: ["friendly", "neutral", "hostile"] },
            notes: { type: "string", maxLength: 2e3 },
          },
        },
        {
          type: "object",
          additionalProperties: false,
          required: [
            "kind",
            "id",
            "handle",
            "displayName",
            "standing",
            "notes",
          ],
          properties: {
            kind: { const: "update" },
            id: {
              type: "string",
              pattern: "^[1-9][0-9]{0,18}$",
              maxLength: 19,
            },
            handle: { type: "string", minLength: 1, maxLength: 80 },
            displayName: { type: "string", maxLength: 100 },
            standing: { enum: ["friendly", "neutral", "hostile"] },
            notes: { type: "string", maxLength: 2e3 },
          },
        },
        {
          type: "object",
          additionalProperties: false,
          required: ["kind", "id"],
          properties: {
            kind: { const: "delete" },
            id: {
              type: "string",
              pattern: "^[1-9][0-9]{0,18}$",
              maxLength: 19,
            },
          },
        },
      ],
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
        (data.expectedRevision === void 0 && (missing0 = "expectedRevision")) ||
        (data.mutation === void 0 && (missing0 = "mutation"))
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
              key0 === "expectedRevision" ||
              key0 === "mutation"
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
            if (data.expectedRevision !== void 0) {
              let data1 = data.expectedRevision;
              const _errs3 = errors;
              if (
                !(typeof data1 == "number" && !(data1 % 1) && !isNaN(data1))
              ) {
                validate21.errors = [
                  {
                    instancePath: instancePath + "/expectedRevision",
                    schemaPath: "#/properties/expectedRevision/type",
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
                        instancePath: instancePath + "/expectedRevision",
                        schemaPath: "#/properties/expectedRevision/maximum",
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
                          instancePath: instancePath + "/expectedRevision",
                          schemaPath: "#/properties/expectedRevision/minimum",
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
              if (data.mutation !== void 0) {
                let data2 = data.mutation;
                const _errs5 = errors;
                const _errs6 = errors;
                let valid1 = false;
                let passing0 = null;
                const _errs7 = errors;
                if (errors === _errs7) {
                  if (
                    data2 &&
                    typeof data2 == "object" &&
                    !Array.isArray(data2)
                  ) {
                    let missing1;
                    if (
                      (data2.kind === void 0 && (missing1 = "kind")) ||
                      (data2.handle === void 0 && (missing1 = "handle")) ||
                      (data2.displayName === void 0 &&
                        (missing1 = "displayName")) ||
                      (data2.standing === void 0 && (missing1 = "standing")) ||
                      (data2.notes === void 0 && (missing1 = "notes"))
                    ) {
                      const err0 = {
                        instancePath: instancePath + "/mutation",
                        schemaPath: "#/properties/mutation/oneOf/0/required",
                        keyword: "required",
                        params: { missingProperty: missing1 },
                        message:
                          "must have required property '" + missing1 + "'",
                      };
                      if (vErrors === null) {
                        vErrors = [err0];
                      } else {
                        vErrors.push(err0);
                      }
                      errors++;
                    } else {
                      const _errs9 = errors;
                      for (const key1 in data2) {
                        if (
                          !(
                            key1 === "kind" ||
                            key1 === "handle" ||
                            key1 === "displayName" ||
                            key1 === "standing" ||
                            key1 === "notes"
                          )
                        ) {
                          const err1 = {
                            instancePath: instancePath + "/mutation",
                            schemaPath:
                              "#/properties/mutation/oneOf/0/additionalProperties",
                            keyword: "additionalProperties",
                            params: { additionalProperty: key1 },
                            message: "must NOT have additional properties",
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
                      if (_errs9 === errors) {
                        if (data2.kind !== void 0) {
                          const _errs10 = errors;
                          if ("create" !== data2.kind) {
                            const err2 = {
                              instancePath: instancePath + "/mutation/kind",
                              schemaPath:
                                "#/properties/mutation/oneOf/0/properties/kind/const",
                              keyword: "const",
                              params: { allowedValue: "create" },
                              message: "must be equal to constant",
                            };
                            if (vErrors === null) {
                              vErrors = [err2];
                            } else {
                              vErrors.push(err2);
                            }
                            errors++;
                          }
                          var valid2 = _errs10 === errors;
                        } else {
                          var valid2 = true;
                        }
                        if (valid2) {
                          if (data2.handle !== void 0) {
                            let data4 = data2.handle;
                            const _errs11 = errors;
                            if (errors === _errs11) {
                              if (typeof data4 === "string") {
                                if (func2(data4) > 80) {
                                  const err3 = {
                                    instancePath:
                                      instancePath + "/mutation/handle",
                                    schemaPath:
                                      "#/properties/mutation/oneOf/0/properties/handle/maxLength",
                                    keyword: "maxLength",
                                    params: { limit: 80 },
                                    message:
                                      "must NOT have more than 80 characters",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err3];
                                  } else {
                                    vErrors.push(err3);
                                  }
                                  errors++;
                                } else {
                                  if (func2(data4) < 1) {
                                    const err4 = {
                                      instancePath:
                                        instancePath + "/mutation/handle",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/0/properties/handle/minLength",
                                      keyword: "minLength",
                                      params: { limit: 1 },
                                      message:
                                        "must NOT have fewer than 1 characters",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err4];
                                    } else {
                                      vErrors.push(err4);
                                    }
                                    errors++;
                                  }
                                }
                              } else {
                                const err5 = {
                                  instancePath:
                                    instancePath + "/mutation/handle",
                                  schemaPath:
                                    "#/properties/mutation/oneOf/0/properties/handle/type",
                                  keyword: "type",
                                  params: { type: "string" },
                                  message: "must be string",
                                };
                                if (vErrors === null) {
                                  vErrors = [err5];
                                } else {
                                  vErrors.push(err5);
                                }
                                errors++;
                              }
                            }
                            var valid2 = _errs11 === errors;
                          } else {
                            var valid2 = true;
                          }
                          if (valid2) {
                            if (data2.displayName !== void 0) {
                              let data5 = data2.displayName;
                              const _errs13 = errors;
                              if (errors === _errs13) {
                                if (typeof data5 === "string") {
                                  if (func2(data5) > 100) {
                                    const err6 = {
                                      instancePath:
                                        instancePath + "/mutation/displayName",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/0/properties/displayName/maxLength",
                                      keyword: "maxLength",
                                      params: { limit: 100 },
                                      message:
                                        "must NOT have more than 100 characters",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err6];
                                    } else {
                                      vErrors.push(err6);
                                    }
                                    errors++;
                                  }
                                } else {
                                  const err7 = {
                                    instancePath:
                                      instancePath + "/mutation/displayName",
                                    schemaPath:
                                      "#/properties/mutation/oneOf/0/properties/displayName/type",
                                    keyword: "type",
                                    params: { type: "string" },
                                    message: "must be string",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err7];
                                  } else {
                                    vErrors.push(err7);
                                  }
                                  errors++;
                                }
                              }
                              var valid2 = _errs13 === errors;
                            } else {
                              var valid2 = true;
                            }
                            if (valid2) {
                              if (data2.standing !== void 0) {
                                let data6 = data2.standing;
                                const _errs15 = errors;
                                if (
                                  !(
                                    data6 === "friendly" ||
                                    data6 === "neutral" ||
                                    data6 === "hostile"
                                  )
                                ) {
                                  const err8 = {
                                    instancePath:
                                      instancePath + "/mutation/standing",
                                    schemaPath:
                                      "#/properties/mutation/oneOf/0/properties/standing/enum",
                                    keyword: "enum",
                                    params: {
                                      allowedValues:
                                        schema6.properties.mutation.oneOf[0]
                                          .properties.standing.enum,
                                    },
                                    message:
                                      "must be equal to one of the allowed values",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err8];
                                  } else {
                                    vErrors.push(err8);
                                  }
                                  errors++;
                                }
                                var valid2 = _errs15 === errors;
                              } else {
                                var valid2 = true;
                              }
                              if (valid2) {
                                if (data2.notes !== void 0) {
                                  let data7 = data2.notes;
                                  const _errs16 = errors;
                                  if (errors === _errs16) {
                                    if (typeof data7 === "string") {
                                      if (func2(data7) > 2e3) {
                                        const err9 = {
                                          instancePath:
                                            instancePath + "/mutation/notes",
                                          schemaPath:
                                            "#/properties/mutation/oneOf/0/properties/notes/maxLength",
                                          keyword: "maxLength",
                                          params: { limit: 2e3 },
                                          message:
                                            "must NOT have more than 2000 characters",
                                        };
                                        if (vErrors === null) {
                                          vErrors = [err9];
                                        } else {
                                          vErrors.push(err9);
                                        }
                                        errors++;
                                      }
                                    } else {
                                      const err10 = {
                                        instancePath:
                                          instancePath + "/mutation/notes",
                                        schemaPath:
                                          "#/properties/mutation/oneOf/0/properties/notes/type",
                                        keyword: "type",
                                        params: { type: "string" },
                                        message: "must be string",
                                      };
                                      if (vErrors === null) {
                                        vErrors = [err10];
                                      } else {
                                        vErrors.push(err10);
                                      }
                                      errors++;
                                    }
                                  }
                                  var valid2 = _errs16 === errors;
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
                    const err11 = {
                      instancePath: instancePath + "/mutation",
                      schemaPath: "#/properties/mutation/oneOf/0/type",
                      keyword: "type",
                      params: { type: "object" },
                      message: "must be object",
                    };
                    if (vErrors === null) {
                      vErrors = [err11];
                    } else {
                      vErrors.push(err11);
                    }
                    errors++;
                  }
                }
                var _valid0 = _errs7 === errors;
                if (_valid0) {
                  valid1 = true;
                  passing0 = 0;
                }
                const _errs18 = errors;
                if (errors === _errs18) {
                  if (
                    data2 &&
                    typeof data2 == "object" &&
                    !Array.isArray(data2)
                  ) {
                    let missing2;
                    if (
                      (data2.kind === void 0 && (missing2 = "kind")) ||
                      (data2.id === void 0 && (missing2 = "id")) ||
                      (data2.handle === void 0 && (missing2 = "handle")) ||
                      (data2.displayName === void 0 &&
                        (missing2 = "displayName")) ||
                      (data2.standing === void 0 && (missing2 = "standing")) ||
                      (data2.notes === void 0 && (missing2 = "notes"))
                    ) {
                      const err12 = {
                        instancePath: instancePath + "/mutation",
                        schemaPath: "#/properties/mutation/oneOf/1/required",
                        keyword: "required",
                        params: { missingProperty: missing2 },
                        message:
                          "must have required property '" + missing2 + "'",
                      };
                      if (vErrors === null) {
                        vErrors = [err12];
                      } else {
                        vErrors.push(err12);
                      }
                      errors++;
                    } else {
                      const _errs20 = errors;
                      for (const key2 in data2) {
                        if (
                          !(
                            key2 === "kind" ||
                            key2 === "id" ||
                            key2 === "handle" ||
                            key2 === "displayName" ||
                            key2 === "standing" ||
                            key2 === "notes"
                          )
                        ) {
                          const err13 = {
                            instancePath: instancePath + "/mutation",
                            schemaPath:
                              "#/properties/mutation/oneOf/1/additionalProperties",
                            keyword: "additionalProperties",
                            params: { additionalProperty: key2 },
                            message: "must NOT have additional properties",
                          };
                          if (vErrors === null) {
                            vErrors = [err13];
                          } else {
                            vErrors.push(err13);
                          }
                          errors++;
                          break;
                        }
                      }
                      if (_errs20 === errors) {
                        if (data2.kind !== void 0) {
                          const _errs21 = errors;
                          if ("update" !== data2.kind) {
                            const err14 = {
                              instancePath: instancePath + "/mutation/kind",
                              schemaPath:
                                "#/properties/mutation/oneOf/1/properties/kind/const",
                              keyword: "const",
                              params: { allowedValue: "update" },
                              message: "must be equal to constant",
                            };
                            if (vErrors === null) {
                              vErrors = [err14];
                            } else {
                              vErrors.push(err14);
                            }
                            errors++;
                          }
                          var valid3 = _errs21 === errors;
                        } else {
                          var valid3 = true;
                        }
                        if (valid3) {
                          if (data2.id !== void 0) {
                            let data9 = data2.id;
                            const _errs22 = errors;
                            if (errors === _errs22) {
                              if (typeof data9 === "string") {
                                if (func2(data9) > 19) {
                                  const err15 = {
                                    instancePath: instancePath + "/mutation/id",
                                    schemaPath:
                                      "#/properties/mutation/oneOf/1/properties/id/maxLength",
                                    keyword: "maxLength",
                                    params: { limit: 19 },
                                    message:
                                      "must NOT have more than 19 characters",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err15];
                                  } else {
                                    vErrors.push(err15);
                                  }
                                  errors++;
                                } else {
                                  if (!pattern0.test(data9)) {
                                    const err16 = {
                                      instancePath:
                                        instancePath + "/mutation/id",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/1/properties/id/pattern",
                                      keyword: "pattern",
                                      params: { pattern: "^[1-9][0-9]{0,18}$" },
                                      message:
                                        'must match pattern "^[1-9][0-9]{0,18}$"',
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err16];
                                    } else {
                                      vErrors.push(err16);
                                    }
                                    errors++;
                                  }
                                }
                              } else {
                                const err17 = {
                                  instancePath: instancePath + "/mutation/id",
                                  schemaPath:
                                    "#/properties/mutation/oneOf/1/properties/id/type",
                                  keyword: "type",
                                  params: { type: "string" },
                                  message: "must be string",
                                };
                                if (vErrors === null) {
                                  vErrors = [err17];
                                } else {
                                  vErrors.push(err17);
                                }
                                errors++;
                              }
                            }
                            var valid3 = _errs22 === errors;
                          } else {
                            var valid3 = true;
                          }
                          if (valid3) {
                            if (data2.handle !== void 0) {
                              let data10 = data2.handle;
                              const _errs24 = errors;
                              if (errors === _errs24) {
                                if (typeof data10 === "string") {
                                  if (func2(data10) > 80) {
                                    const err18 = {
                                      instancePath:
                                        instancePath + "/mutation/handle",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/1/properties/handle/maxLength",
                                      keyword: "maxLength",
                                      params: { limit: 80 },
                                      message:
                                        "must NOT have more than 80 characters",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err18];
                                    } else {
                                      vErrors.push(err18);
                                    }
                                    errors++;
                                  } else {
                                    if (func2(data10) < 1) {
                                      const err19 = {
                                        instancePath:
                                          instancePath + "/mutation/handle",
                                        schemaPath:
                                          "#/properties/mutation/oneOf/1/properties/handle/minLength",
                                        keyword: "minLength",
                                        params: { limit: 1 },
                                        message:
                                          "must NOT have fewer than 1 characters",
                                      };
                                      if (vErrors === null) {
                                        vErrors = [err19];
                                      } else {
                                        vErrors.push(err19);
                                      }
                                      errors++;
                                    }
                                  }
                                } else {
                                  const err20 = {
                                    instancePath:
                                      instancePath + "/mutation/handle",
                                    schemaPath:
                                      "#/properties/mutation/oneOf/1/properties/handle/type",
                                    keyword: "type",
                                    params: { type: "string" },
                                    message: "must be string",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err20];
                                  } else {
                                    vErrors.push(err20);
                                  }
                                  errors++;
                                }
                              }
                              var valid3 = _errs24 === errors;
                            } else {
                              var valid3 = true;
                            }
                            if (valid3) {
                              if (data2.displayName !== void 0) {
                                let data11 = data2.displayName;
                                const _errs26 = errors;
                                if (errors === _errs26) {
                                  if (typeof data11 === "string") {
                                    if (func2(data11) > 100) {
                                      const err21 = {
                                        instancePath:
                                          instancePath +
                                          "/mutation/displayName",
                                        schemaPath:
                                          "#/properties/mutation/oneOf/1/properties/displayName/maxLength",
                                        keyword: "maxLength",
                                        params: { limit: 100 },
                                        message:
                                          "must NOT have more than 100 characters",
                                      };
                                      if (vErrors === null) {
                                        vErrors = [err21];
                                      } else {
                                        vErrors.push(err21);
                                      }
                                      errors++;
                                    }
                                  } else {
                                    const err22 = {
                                      instancePath:
                                        instancePath + "/mutation/displayName",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/1/properties/displayName/type",
                                      keyword: "type",
                                      params: { type: "string" },
                                      message: "must be string",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err22];
                                    } else {
                                      vErrors.push(err22);
                                    }
                                    errors++;
                                  }
                                }
                                var valid3 = _errs26 === errors;
                              } else {
                                var valid3 = true;
                              }
                              if (valid3) {
                                if (data2.standing !== void 0) {
                                  let data12 = data2.standing;
                                  const _errs28 = errors;
                                  if (
                                    !(
                                      data12 === "friendly" ||
                                      data12 === "neutral" ||
                                      data12 === "hostile"
                                    )
                                  ) {
                                    const err23 = {
                                      instancePath:
                                        instancePath + "/mutation/standing",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/1/properties/standing/enum",
                                      keyword: "enum",
                                      params: {
                                        allowedValues:
                                          schema6.properties.mutation.oneOf[1]
                                            .properties.standing.enum,
                                      },
                                      message:
                                        "must be equal to one of the allowed values",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err23];
                                    } else {
                                      vErrors.push(err23);
                                    }
                                    errors++;
                                  }
                                  var valid3 = _errs28 === errors;
                                } else {
                                  var valid3 = true;
                                }
                                if (valid3) {
                                  if (data2.notes !== void 0) {
                                    let data13 = data2.notes;
                                    const _errs29 = errors;
                                    if (errors === _errs29) {
                                      if (typeof data13 === "string") {
                                        if (func2(data13) > 2e3) {
                                          const err24 = {
                                            instancePath:
                                              instancePath + "/mutation/notes",
                                            schemaPath:
                                              "#/properties/mutation/oneOf/1/properties/notes/maxLength",
                                            keyword: "maxLength",
                                            params: { limit: 2e3 },
                                            message:
                                              "must NOT have more than 2000 characters",
                                          };
                                          if (vErrors === null) {
                                            vErrors = [err24];
                                          } else {
                                            vErrors.push(err24);
                                          }
                                          errors++;
                                        }
                                      } else {
                                        const err25 = {
                                          instancePath:
                                            instancePath + "/mutation/notes",
                                          schemaPath:
                                            "#/properties/mutation/oneOf/1/properties/notes/type",
                                          keyword: "type",
                                          params: { type: "string" },
                                          message: "must be string",
                                        };
                                        if (vErrors === null) {
                                          vErrors = [err25];
                                        } else {
                                          vErrors.push(err25);
                                        }
                                        errors++;
                                      }
                                    }
                                    var valid3 = _errs29 === errors;
                                  } else {
                                    var valid3 = true;
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  } else {
                    const err26 = {
                      instancePath: instancePath + "/mutation",
                      schemaPath: "#/properties/mutation/oneOf/1/type",
                      keyword: "type",
                      params: { type: "object" },
                      message: "must be object",
                    };
                    if (vErrors === null) {
                      vErrors = [err26];
                    } else {
                      vErrors.push(err26);
                    }
                    errors++;
                  }
                }
                var _valid0 = _errs18 === errors;
                if (_valid0 && valid1) {
                  valid1 = false;
                  passing0 = [passing0, 1];
                } else {
                  if (_valid0) {
                    valid1 = true;
                    passing0 = 1;
                  }
                  const _errs31 = errors;
                  if (errors === _errs31) {
                    if (
                      data2 &&
                      typeof data2 == "object" &&
                      !Array.isArray(data2)
                    ) {
                      let missing3;
                      if (
                        (data2.kind === void 0 && (missing3 = "kind")) ||
                        (data2.id === void 0 && (missing3 = "id"))
                      ) {
                        const err27 = {
                          instancePath: instancePath + "/mutation",
                          schemaPath: "#/properties/mutation/oneOf/2/required",
                          keyword: "required",
                          params: { missingProperty: missing3 },
                          message:
                            "must have required property '" + missing3 + "'",
                        };
                        if (vErrors === null) {
                          vErrors = [err27];
                        } else {
                          vErrors.push(err27);
                        }
                        errors++;
                      } else {
                        const _errs33 = errors;
                        for (const key3 in data2) {
                          if (!(key3 === "kind" || key3 === "id")) {
                            const err28 = {
                              instancePath: instancePath + "/mutation",
                              schemaPath:
                                "#/properties/mutation/oneOf/2/additionalProperties",
                              keyword: "additionalProperties",
                              params: { additionalProperty: key3 },
                              message: "must NOT have additional properties",
                            };
                            if (vErrors === null) {
                              vErrors = [err28];
                            } else {
                              vErrors.push(err28);
                            }
                            errors++;
                            break;
                          }
                        }
                        if (_errs33 === errors) {
                          if (data2.kind !== void 0) {
                            const _errs34 = errors;
                            if ("delete" !== data2.kind) {
                              const err29 = {
                                instancePath: instancePath + "/mutation/kind",
                                schemaPath:
                                  "#/properties/mutation/oneOf/2/properties/kind/const",
                                keyword: "const",
                                params: { allowedValue: "delete" },
                                message: "must be equal to constant",
                              };
                              if (vErrors === null) {
                                vErrors = [err29];
                              } else {
                                vErrors.push(err29);
                              }
                              errors++;
                            }
                            var valid4 = _errs34 === errors;
                          } else {
                            var valid4 = true;
                          }
                          if (valid4) {
                            if (data2.id !== void 0) {
                              let data15 = data2.id;
                              const _errs35 = errors;
                              if (errors === _errs35) {
                                if (typeof data15 === "string") {
                                  if (func2(data15) > 19) {
                                    const err30 = {
                                      instancePath:
                                        instancePath + "/mutation/id",
                                      schemaPath:
                                        "#/properties/mutation/oneOf/2/properties/id/maxLength",
                                      keyword: "maxLength",
                                      params: { limit: 19 },
                                      message:
                                        "must NOT have more than 19 characters",
                                    };
                                    if (vErrors === null) {
                                      vErrors = [err30];
                                    } else {
                                      vErrors.push(err30);
                                    }
                                    errors++;
                                  } else {
                                    if (!pattern0.test(data15)) {
                                      const err31 = {
                                        instancePath:
                                          instancePath + "/mutation/id",
                                        schemaPath:
                                          "#/properties/mutation/oneOf/2/properties/id/pattern",
                                        keyword: "pattern",
                                        params: {
                                          pattern: "^[1-9][0-9]{0,18}$",
                                        },
                                        message:
                                          'must match pattern "^[1-9][0-9]{0,18}$"',
                                      };
                                      if (vErrors === null) {
                                        vErrors = [err31];
                                      } else {
                                        vErrors.push(err31);
                                      }
                                      errors++;
                                    }
                                  }
                                } else {
                                  const err32 = {
                                    instancePath: instancePath + "/mutation/id",
                                    schemaPath:
                                      "#/properties/mutation/oneOf/2/properties/id/type",
                                    keyword: "type",
                                    params: { type: "string" },
                                    message: "must be string",
                                  };
                                  if (vErrors === null) {
                                    vErrors = [err32];
                                  } else {
                                    vErrors.push(err32);
                                  }
                                  errors++;
                                }
                              }
                              var valid4 = _errs35 === errors;
                            } else {
                              var valid4 = true;
                            }
                          }
                        }
                      }
                    } else {
                      const err33 = {
                        instancePath: instancePath + "/mutation",
                        schemaPath: "#/properties/mutation/oneOf/2/type",
                        keyword: "type",
                        params: { type: "object" },
                        message: "must be object",
                      };
                      if (vErrors === null) {
                        vErrors = [err33];
                      } else {
                        vErrors.push(err33);
                      }
                      errors++;
                    }
                  }
                  var _valid0 = _errs31 === errors;
                  if (_valid0 && valid1) {
                    valid1 = false;
                    passing0 = [passing0, 2];
                  } else {
                    if (_valid0) {
                      valid1 = true;
                      passing0 = 2;
                    }
                  }
                }
                if (!valid1) {
                  const err34 = {
                    instancePath: instancePath + "/mutation",
                    schemaPath: "#/properties/mutation/oneOf",
                    keyword: "oneOf",
                    params: { passingSchemas: passing0 },
                    message: "must match exactly one schema in oneOf",
                  };
                  if (vErrors === null) {
                    vErrors = [err34];
                  } else {
                    vErrors.push(err34);
                  }
                  errors++;
                  validate21.errors = vErrors;
                  return false;
                } else {
                  errors = _errs6;
                  if (vErrors !== null) {
                    if (_errs6) {
                      vErrors.length = _errs6;
                    } else {
                      vErrors = null;
                    }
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
