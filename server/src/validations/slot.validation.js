import { body, validationResult } from "express-validator";

const allowedStatuses = [
  "AVAILABLE",
  "BOOKED",
  "UNAVAILABLE",
];

export const validateCreateSlot = [
  body("serviceId")
    .notEmpty()
    .withMessage("Service ID is required.")
    .isUUID()
    .withMessage("Service ID must be a valid UUID."),

  body("startTime")
    .notEmpty()
    .withMessage("Start time is required.")
    .isISO8601()
    .withMessage("Start time must be a valid ISO date and time."),

  body("endTime")
    .notEmpty()
    .withMessage("End time is required.")
    .isISO8601()
    .withMessage("End time must be a valid ISO date and time."),

  handleValidationErrors,
];

export const validateUpdateSlot = [
  body("serviceId")
    .optional()
    .isUUID()
    .withMessage("Service ID must be a valid UUID."),

  body("startTime")
    .optional()
    .isISO8601()
    .withMessage("Start time must be a valid ISO date and time."),

  body("endTime")
    .optional()
    .isISO8601()
    .withMessage("End time must be a valid ISO date and time."),

  body("status")
    .optional()
    .isIn(allowedStatuses)
    .withMessage(
      "Status must be AVAILABLE, BOOKED, or UNAVAILABLE."
    ),

  body().custom((value) => {
    const allowedFields = [
      "serviceId",
      "startTime",
      "endTime",
      "status",
    ];

    const submittedFields = Object.keys(value);

    if (submittedFields.length === 0) {
      throw new Error("At least one field must be provided.");
    }

    const invalidFields = submittedFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      throw new Error(
        `Unsupported fields: ${invalidFields.join(", ")}.`
      );
    }

    return true;
  }),

  handleValidationErrors,
];

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array(),
    });
  }

  next();
}