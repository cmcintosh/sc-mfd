/* Generated from original SC MFD schemas. Bundled AJV/esbuild MIT helpers: see ../../../THIRD_PARTY_NOTICES.md and ../../../licenses/. */
// validator.mjs
var validate = validate21;
var validator_default = validate21;
var schema6 = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "ShellSnapshot",
  type: "object",
  additionalProperties: false,
  required: [
    "protocolVersion",
    "available",
    "mode",
    "animation",
    "trayAvailable",
    "shortcut",
    "leaseRemainingMs",
    "error",
    "revision",
  ],
  properties: {
    protocolVersion: { const: 1 },
    available: { type: "boolean" },
    mode: { enum: ["hidden", "passive", "pointer", "text", "fault"] },
    animation: { type: "boolean" },
    trayAvailable: { type: "boolean" },
    shortcut: { enum: ["off", "registered", "unavailable"] },
    leaseRemainingMs: { type: "integer", minimum: 0, maximum: 3e4 },
    error: {
      enum: [
        null,
        "native_transition_failed",
        "recovery_unavailable",
        "shortcut_unavailable",
        "invalid_transition",
      ],
    },
    revision: { type: "integer", minimum: 0 },
  },
};
var func2 = Object.prototype.hasOwnProperty;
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
        (data.available === void 0 && (missing0 = "available")) ||
        (data.mode === void 0 && (missing0 = "mode")) ||
        (data.animation === void 0 && (missing0 = "animation")) ||
        (data.trayAvailable === void 0 && (missing0 = "trayAvailable")) ||
        (data.shortcut === void 0 && (missing0 = "shortcut")) ||
        (data.leaseRemainingMs === void 0 && (missing0 = "leaseRemainingMs")) ||
        (data.error === void 0 && (missing0 = "error")) ||
        (data.revision === void 0 && (missing0 = "revision"))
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
            if (data.available !== void 0) {
              const _errs3 = errors;
              if (typeof data.available !== "boolean") {
                validate21.errors = [
                  {
                    instancePath: instancePath + "/available",
                    schemaPath: "#/properties/available/type",
                    keyword: "type",
                    params: { type: "boolean" },
                    message: "must be boolean",
                  },
                ];
                return false;
              }
              var valid0 = _errs3 === errors;
            } else {
              var valid0 = true;
            }
            if (valid0) {
              if (data.mode !== void 0) {
                let data2 = data.mode;
                const _errs5 = errors;
                if (
                  !(
                    data2 === "hidden" ||
                    data2 === "passive" ||
                    data2 === "pointer" ||
                    data2 === "text" ||
                    data2 === "fault"
                  )
                ) {
                  validate21.errors = [
                    {
                      instancePath: instancePath + "/mode",
                      schemaPath: "#/properties/mode/enum",
                      keyword: "enum",
                      params: { allowedValues: schema6.properties.mode.enum },
                      message: "must be equal to one of the allowed values",
                    },
                  ];
                  return false;
                }
                var valid0 = _errs5 === errors;
              } else {
                var valid0 = true;
              }
              if (valid0) {
                if (data.animation !== void 0) {
                  const _errs6 = errors;
                  if (typeof data.animation !== "boolean") {
                    validate21.errors = [
                      {
                        instancePath: instancePath + "/animation",
                        schemaPath: "#/properties/animation/type",
                        keyword: "type",
                        params: { type: "boolean" },
                        message: "must be boolean",
                      },
                    ];
                    return false;
                  }
                  var valid0 = _errs6 === errors;
                } else {
                  var valid0 = true;
                }
                if (valid0) {
                  if (data.trayAvailable !== void 0) {
                    const _errs8 = errors;
                    if (typeof data.trayAvailable !== "boolean") {
                      validate21.errors = [
                        {
                          instancePath: instancePath + "/trayAvailable",
                          schemaPath: "#/properties/trayAvailable/type",
                          keyword: "type",
                          params: { type: "boolean" },
                          message: "must be boolean",
                        },
                      ];
                      return false;
                    }
                    var valid0 = _errs8 === errors;
                  } else {
                    var valid0 = true;
                  }
                  if (valid0) {
                    if (data.shortcut !== void 0) {
                      let data5 = data.shortcut;
                      const _errs10 = errors;
                      if (
                        !(
                          data5 === "off" ||
                          data5 === "registered" ||
                          data5 === "unavailable"
                        )
                      ) {
                        validate21.errors = [
                          {
                            instancePath: instancePath + "/shortcut",
                            schemaPath: "#/properties/shortcut/enum",
                            keyword: "enum",
                            params: {
                              allowedValues: schema6.properties.shortcut.enum,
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
                      if (data.leaseRemainingMs !== void 0) {
                        let data6 = data.leaseRemainingMs;
                        const _errs11 = errors;
                        if (
                          !(
                            typeof data6 == "number" &&
                            !(data6 % 1) &&
                            !isNaN(data6)
                          )
                        ) {
                          validate21.errors = [
                            {
                              instancePath: instancePath + "/leaseRemainingMs",
                              schemaPath: "#/properties/leaseRemainingMs/type",
                              keyword: "type",
                              params: { type: "integer" },
                              message: "must be integer",
                            },
                          ];
                          return false;
                        }
                        if (errors === _errs11) {
                          if (typeof data6 == "number") {
                            if (data6 > 3e4 || isNaN(data6)) {
                              validate21.errors = [
                                {
                                  instancePath:
                                    instancePath + "/leaseRemainingMs",
                                  schemaPath:
                                    "#/properties/leaseRemainingMs/maximum",
                                  keyword: "maximum",
                                  params: { comparison: "<=", limit: 3e4 },
                                  message: "must be <= 30000",
                                },
                              ];
                              return false;
                            } else {
                              if (data6 < 0 || isNaN(data6)) {
                                validate21.errors = [
                                  {
                                    instancePath:
                                      instancePath + "/leaseRemainingMs",
                                    schemaPath:
                                      "#/properties/leaseRemainingMs/minimum",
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
                        var valid0 = _errs11 === errors;
                      } else {
                        var valid0 = true;
                      }
                      if (valid0) {
                        if (data.error !== void 0) {
                          let data7 = data.error;
                          const _errs13 = errors;
                          if (
                            !(
                              data7 === null ||
                              data7 === "native_transition_failed" ||
                              data7 === "recovery_unavailable" ||
                              data7 === "shortcut_unavailable" ||
                              data7 === "invalid_transition"
                            )
                          ) {
                            validate21.errors = [
                              {
                                instancePath: instancePath + "/error",
                                schemaPath: "#/properties/error/enum",
                                keyword: "enum",
                                params: {
                                  allowedValues: schema6.properties.error.enum,
                                },
                                message:
                                  "must be equal to one of the allowed values",
                              },
                            ];
                            return false;
                          }
                          var valid0 = _errs13 === errors;
                        } else {
                          var valid0 = true;
                        }
                        if (valid0) {
                          if (data.revision !== void 0) {
                            let data8 = data.revision;
                            const _errs14 = errors;
                            if (
                              !(
                                typeof data8 == "number" &&
                                !(data8 % 1) &&
                                !isNaN(data8)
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
                            if (errors === _errs14) {
                              if (typeof data8 == "number") {
                                if (data8 < 0 || isNaN(data8)) {
                                  validate21.errors = [
                                    {
                                      instancePath: instancePath + "/revision",
                                      schemaPath:
                                        "#/properties/revision/minimum",
                                      keyword: "minimum",
                                      params: { comparison: ">=", limit: 0 },
                                      message: "must be >= 0",
                                    },
                                  ];
                                  return false;
                                }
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
