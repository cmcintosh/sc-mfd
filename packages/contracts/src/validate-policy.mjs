/* Generated from original SC MFD schemas. Bundled AJV/esbuild MIT helpers: see ../../../THIRD_PARTY_NOTICES.md and ../../../licenses/. */
// validator.mjs
var validate = validate21;
var validator_default = validate21;
var schema6 = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "PolicySnapshot",
  type: "object",
  additionalProperties: false,
  required: [
    "protocolVersion",
    "mode",
    "capabilities",
    "activeExternalConnections",
    "recentEvents",
  ],
  properties: {
    protocolVersion: { const: 1 },
    mode: { const: "local" },
    activeExternalConnections: { const: 0 },
    capabilities: {
      type: "array",
      minItems: 7,
      maxItems: 7,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["capability", "consented", "available"],
        properties: {
          capability: { $ref: "#/$defs/Capability" },
          consented: { type: "boolean" },
          available: { const: false },
        },
      },
    },
    recentEvents: {
      type: "array",
      maxItems: 64,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["sequence", "capability", "result"],
        properties: {
          sequence: { type: "integer", minimum: 1 },
          capability: {
            anyOf: [{ $ref: "#/$defs/Capability" }, { type: "null" }],
          },
          result: {
            enum: [
              "sensitive_data",
              "invalid_payload",
              "invalid_consent",
              "expired_or_revoked",
              "missing_consent",
              "transport_unavailable",
              "method_forbidden",
              "destination_forbidden",
              "body_forbidden",
              "redirect_forbidden",
              "non_synthetic_source",
            ],
          },
        },
      },
    },
  },
  $defs: {
    Capability: {
      enum: [
        "lan_devices",
        "public_data",
        "updates",
        "peer_session",
        "peer_infrastructure",
        "microphone",
        "discord",
      ],
    },
  },
};
var schema7 = {
  enum: [
    "lan_devices",
    "public_data",
    "updates",
    "peer_session",
    "peer_infrastructure",
    "microphone",
    "discord",
  ],
};
function validate22(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data } = {},
) {
  let vErrors = null;
  let errors = 0;
  if (
    !(
      data === "lan_devices" ||
      data === "public_data" ||
      data === "updates" ||
      data === "peer_session" ||
      data === "peer_infrastructure" ||
      data === "microphone" ||
      data === "discord"
    )
  ) {
    validate22.errors = [
      {
        instancePath,
        schemaPath: "#/enum",
        keyword: "enum",
        params: { allowedValues: schema7.enum },
        message: "must be equal to one of the allowed values",
      },
    ];
    return false;
  }
  validate22.errors = vErrors;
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
        (data.capabilities === void 0 && (missing0 = "capabilities")) ||
        (data.activeExternalConnections === void 0 &&
          (missing0 = "activeExternalConnections")) ||
        (data.recentEvents === void 0 && (missing0 = "recentEvents"))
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
              key0 === "mode" ||
              key0 === "activeExternalConnections" ||
              key0 === "capabilities" ||
              key0 === "recentEvents"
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
            if (data.mode !== void 0) {
              const _errs3 = errors;
              if ("local" !== data.mode) {
                validate21.errors = [
                  {
                    instancePath: instancePath + "/mode",
                    schemaPath: "#/properties/mode/const",
                    keyword: "const",
                    params: { allowedValue: "local" },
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
              if (data.activeExternalConnections !== void 0) {
                const _errs4 = errors;
                if (0 !== data.activeExternalConnections) {
                  validate21.errors = [
                    {
                      instancePath: instancePath + "/activeExternalConnections",
                      schemaPath:
                        "#/properties/activeExternalConnections/const",
                      keyword: "const",
                      params: { allowedValue: 0 },
                      message: "must be equal to constant",
                    },
                  ];
                  return false;
                }
                var valid0 = _errs4 === errors;
              } else {
                var valid0 = true;
              }
              if (valid0) {
                if (data.capabilities !== void 0) {
                  let data3 = data.capabilities;
                  const _errs5 = errors;
                  if (errors === _errs5) {
                    if (Array.isArray(data3)) {
                      if (data3.length > 7) {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/capabilities",
                            schemaPath: "#/properties/capabilities/maxItems",
                            keyword: "maxItems",
                            params: { limit: 7 },
                            message: "must NOT have more than 7 items",
                          },
                        ];
                        return false;
                      } else {
                        if (data3.length < 7) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/capabilities",
                              schemaPath: "#/properties/capabilities/minItems",
                              keyword: "minItems",
                              params: { limit: 7 },
                              message: "must NOT have fewer than 7 items",
                            },
                          ];
                          return false;
                        } else {
                          var valid1 = true;
                          const len0 = data3.length;
                          for (let i0 = 0; i0 < len0; i0++) {
                            let data4 = data3[i0];
                            const _errs7 = errors;
                            if (errors === _errs7) {
                              if (
                                data4 &&
                                typeof data4 == "object" &&
                                !Array.isArray(data4)
                              ) {
                                let missing1;
                                if (
                                  (data4.capability === void 0 &&
                                    (missing1 = "capability")) ||
                                  (data4.consented === void 0 &&
                                    (missing1 = "consented")) ||
                                  (data4.available === void 0 &&
                                    (missing1 = "available"))
                                ) {
                                  validate21.errors = [
                                    {
                                      instancePath:
                                        instancePath + "/capabilities/" + i0,
                                      schemaPath:
                                        "#/properties/capabilities/items/required",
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
                                  for (const key1 in data4) {
                                    if (
                                      !(
                                        key1 === "capability" ||
                                        key1 === "consented" ||
                                        key1 === "available"
                                      )
                                    ) {
                                      validate21.errors = [
                                        {
                                          instancePath:
                                            instancePath +
                                            "/capabilities/" +
                                            i0,
                                          schemaPath:
                                            "#/properties/capabilities/items/additionalProperties",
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
                                    if (data4.capability !== void 0) {
                                      const _errs10 = errors;
                                      if (
                                        !validate22(data4.capability, {
                                          instancePath:
                                            instancePath +
                                            "/capabilities/" +
                                            i0 +
                                            "/capability",
                                          parentData: data4,
                                          parentDataProperty: "capability",
                                          rootData,
                                        })
                                      ) {
                                        vErrors =
                                          vErrors === null
                                            ? validate22.errors
                                            : vErrors.concat(validate22.errors);
                                        errors = vErrors.length;
                                      }
                                      var valid2 = _errs10 === errors;
                                    } else {
                                      var valid2 = true;
                                    }
                                    if (valid2) {
                                      if (data4.consented !== void 0) {
                                        const _errs11 = errors;
                                        if (
                                          typeof data4.consented !== "boolean"
                                        ) {
                                          validate21.errors = [
                                            {
                                              instancePath:
                                                instancePath +
                                                "/capabilities/" +
                                                i0 +
                                                "/consented",
                                              schemaPath:
                                                "#/properties/capabilities/items/properties/consented/type",
                                              keyword: "type",
                                              params: { type: "boolean" },
                                              message: "must be boolean",
                                            },
                                          ];
                                          return false;
                                        }
                                        var valid2 = _errs11 === errors;
                                      } else {
                                        var valid2 = true;
                                      }
                                      if (valid2) {
                                        if (data4.available !== void 0) {
                                          const _errs13 = errors;
                                          if (false !== data4.available) {
                                            validate21.errors = [
                                              {
                                                instancePath:
                                                  instancePath +
                                                  "/capabilities/" +
                                                  i0 +
                                                  "/available",
                                                schemaPath:
                                                  "#/properties/capabilities/items/properties/available/const",
                                                keyword: "const",
                                                params: { allowedValue: false },
                                                message:
                                                  "must be equal to constant",
                                              },
                                            ];
                                            return false;
                                          }
                                          var valid2 = _errs13 === errors;
                                        } else {
                                          var valid2 = true;
                                        }
                                      }
                                    }
                                  }
                                }
                              } else {
                                validate21.errors = [
                                  {
                                    instancePath:
                                      instancePath + "/capabilities/" + i0,
                                    schemaPath:
                                      "#/properties/capabilities/items/type",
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
                      }
                    } else {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/capabilities",
                          schemaPath: "#/properties/capabilities/type",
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
                if (valid0) {
                  if (data.recentEvents !== void 0) {
                    let data8 = data.recentEvents;
                    const _errs14 = errors;
                    if (errors === _errs14) {
                      if (Array.isArray(data8)) {
                        if (data8.length > 64) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/recentEvents",
                              schemaPath: "#/properties/recentEvents/maxItems",
                              keyword: "maxItems",
                              params: { limit: 64 },
                              message: "must NOT have more than 64 items",
                            },
                          ];
                          return false;
                        } else {
                          var valid3 = true;
                          const len1 = data8.length;
                          for (let i1 = 0; i1 < len1; i1++) {
                            let data9 = data8[i1];
                            const _errs16 = errors;
                            if (errors === _errs16) {
                              if (
                                data9 &&
                                typeof data9 == "object" &&
                                !Array.isArray(data9)
                              ) {
                                let missing2;
                                if (
                                  (data9.sequence === void 0 &&
                                    (missing2 = "sequence")) ||
                                  (data9.capability === void 0 &&
                                    (missing2 = "capability")) ||
                                  (data9.result === void 0 &&
                                    (missing2 = "result"))
                                ) {
                                  validate21.errors = [
                                    {
                                      instancePath:
                                        instancePath + "/recentEvents/" + i1,
                                      schemaPath:
                                        "#/properties/recentEvents/items/required",
                                      keyword: "required",
                                      params: { missingProperty: missing2 },
                                      message:
                                        "must have required property '" +
                                        missing2 +
                                        "'",
                                    },
                                  ];
                                  return false;
                                } else {
                                  const _errs18 = errors;
                                  for (const key2 in data9) {
                                    if (
                                      !(
                                        key2 === "sequence" ||
                                        key2 === "capability" ||
                                        key2 === "result"
                                      )
                                    ) {
                                      validate21.errors = [
                                        {
                                          instancePath:
                                            instancePath +
                                            "/recentEvents/" +
                                            i1,
                                          schemaPath:
                                            "#/properties/recentEvents/items/additionalProperties",
                                          keyword: "additionalProperties",
                                          params: { additionalProperty: key2 },
                                          message:
                                            "must NOT have additional properties",
                                        },
                                      ];
                                      return false;
                                      break;
                                    }
                                  }
                                  if (_errs18 === errors) {
                                    if (data9.sequence !== void 0) {
                                      let data10 = data9.sequence;
                                      const _errs19 = errors;
                                      if (
                                        !(
                                          typeof data10 == "number" &&
                                          !(data10 % 1) &&
                                          !isNaN(data10)
                                        )
                                      ) {
                                        validate21.errors = [
                                          {
                                            instancePath:
                                              instancePath +
                                              "/recentEvents/" +
                                              i1 +
                                              "/sequence",
                                            schemaPath:
                                              "#/properties/recentEvents/items/properties/sequence/type",
                                            keyword: "type",
                                            params: { type: "integer" },
                                            message: "must be integer",
                                          },
                                        ];
                                        return false;
                                      }
                                      if (errors === _errs19) {
                                        if (typeof data10 == "number") {
                                          if (data10 < 1 || isNaN(data10)) {
                                            validate21.errors = [
                                              {
                                                instancePath:
                                                  instancePath +
                                                  "/recentEvents/" +
                                                  i1 +
                                                  "/sequence",
                                                schemaPath:
                                                  "#/properties/recentEvents/items/properties/sequence/minimum",
                                                keyword: "minimum",
                                                params: {
                                                  comparison: ">=",
                                                  limit: 1,
                                                },
                                                message: "must be >= 1",
                                              },
                                            ];
                                            return false;
                                          }
                                        }
                                      }
                                      var valid4 = _errs19 === errors;
                                    } else {
                                      var valid4 = true;
                                    }
                                    if (valid4) {
                                      if (data9.capability !== void 0) {
                                        let data11 = data9.capability;
                                        const _errs21 = errors;
                                        const _errs22 = errors;
                                        let valid5 = false;
                                        const _errs23 = errors;
                                        if (
                                          !validate22(data11, {
                                            instancePath:
                                              instancePath +
                                              "/recentEvents/" +
                                              i1 +
                                              "/capability",
                                            parentData: data9,
                                            parentDataProperty: "capability",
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
                                        var _valid0 = _errs23 === errors;
                                        valid5 = valid5 || _valid0;
                                        if (!valid5) {
                                          const _errs24 = errors;
                                          if (data11 !== null) {
                                            const err0 = {
                                              instancePath:
                                                instancePath +
                                                "/recentEvents/" +
                                                i1 +
                                                "/capability",
                                              schemaPath:
                                                "#/properties/recentEvents/items/properties/capability/anyOf/1/type",
                                              keyword: "type",
                                              params: { type: "null" },
                                              message: "must be null",
                                            };
                                            if (vErrors === null) {
                                              vErrors = [err0];
                                            } else {
                                              vErrors.push(err0);
                                            }
                                            errors++;
                                          }
                                          var _valid0 = _errs24 === errors;
                                          valid5 = valid5 || _valid0;
                                        }
                                        if (!valid5) {
                                          const err1 = {
                                            instancePath:
                                              instancePath +
                                              "/recentEvents/" +
                                              i1 +
                                              "/capability",
                                            schemaPath:
                                              "#/properties/recentEvents/items/properties/capability/anyOf",
                                            keyword: "anyOf",
                                            params: {},
                                            message:
                                              "must match a schema in anyOf",
                                          };
                                          if (vErrors === null) {
                                            vErrors = [err1];
                                          } else {
                                            vErrors.push(err1);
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
                                        var valid4 = _errs21 === errors;
                                      } else {
                                        var valid4 = true;
                                      }
                                      if (valid4) {
                                        if (data9.result !== void 0) {
                                          let data12 = data9.result;
                                          const _errs26 = errors;
                                          if (
                                            !(
                                              data12 === "sensitive_data" ||
                                              data12 === "invalid_payload" ||
                                              data12 === "invalid_consent" ||
                                              data12 === "expired_or_revoked" ||
                                              data12 === "missing_consent" ||
                                              data12 ===
                                                "transport_unavailable" ||
                                              data12 === "method_forbidden" ||
                                              data12 ===
                                                "destination_forbidden" ||
                                              data12 === "body_forbidden" ||
                                              data12 === "redirect_forbidden" ||
                                              data12 === "non_synthetic_source"
                                            )
                                          ) {
                                            validate21.errors = [
                                              {
                                                instancePath:
                                                  instancePath +
                                                  "/recentEvents/" +
                                                  i1 +
                                                  "/result",
                                                schemaPath:
                                                  "#/properties/recentEvents/items/properties/result/enum",
                                                keyword: "enum",
                                                params: {
                                                  allowedValues:
                                                    schema6.properties
                                                      .recentEvents.items
                                                      .properties.result.enum,
                                                },
                                                message:
                                                  "must be equal to one of the allowed values",
                                              },
                                            ];
                                            return false;
                                          }
                                          var valid4 = _errs26 === errors;
                                        } else {
                                          var valid4 = true;
                                        }
                                      }
                                    }
                                  }
                                }
                              } else {
                                validate21.errors = [
                                  {
                                    instancePath:
                                      instancePath + "/recentEvents/" + i1,
                                    schemaPath:
                                      "#/properties/recentEvents/items/type",
                                    keyword: "type",
                                    params: { type: "object" },
                                    message: "must be object",
                                  },
                                ];
                                return false;
                              }
                            }
                            var valid3 = _errs16 === errors;
                            if (!valid3) {
                              break;
                            }
                          }
                        }
                      } else {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/recentEvents",
                            schemaPath: "#/properties/recentEvents/type",
                            keyword: "type",
                            params: { type: "array" },
                            message: "must be array",
                          },
                        ];
                        return false;
                      }
                    }
                    var valid0 = _errs14 === errors;
                  } else {
                    var valid0 = true;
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
