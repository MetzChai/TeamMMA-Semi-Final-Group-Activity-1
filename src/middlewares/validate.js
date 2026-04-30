function validate(schema, selector = "body") {
  return (req, res, next) => {
    const parsed = schema.safeParse(req[selector]);
    if (!parsed.success) {
      return res.status(400).json({
        code: 400,
        status: "error",
        message: "Validation failed",
        errors: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    req[selector] = parsed.data;
    next();
  };
}

module.exports = { validate };
