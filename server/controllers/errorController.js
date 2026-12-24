const mongoose = require("mongoose");
const ErrorEntry = require("../models/ErrorEntry");

const writableFields = ["title", "errorMessage", "cause", "solution", "tags"];
const requiredTextFields = ["title", "errorMessage", "cause", "solution"];

function getWritableFields(body) {
  return writableFields.reduce((fields, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }
    return fields;
  }, {});
}

function validateId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error("Invalid error entry ID");
    error.status = 400;
    throw error;
  }
}

function validateNonBlankFields(fields) {
  for (const field of requiredTextFields) {
    if (Object.prototype.hasOwnProperty.call(fields, field)) {
      if (typeof fields[field] !== "string" || fields[field].trim().length === 0) {
        const error = new Error(`${field} must not be empty`);
        error.status = 400;
        throw error;
      }

      fields[field] = fields[field].trim();
    }
  }
}

async function createErrorEntry(req, res) {
  const fields = getWritableFields(req.body || {});
  const errorEntry = await ErrorEntry.create(fields);
  res.status(201).json(errorEntry);
}

async function listErrorEntries(req, res) {
  const filter = {};
  const { search, tag } = req.query;

  if (typeof search === "string" && search.length > 0) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedSearch, "i");
    filter.$or = [{ title: searchRegex }, { errorMessage: searchRegex }];
  }

  if (typeof tag === "string" && tag.length > 0) {
    filter.tags = tag;
  }

  const errorEntries = await ErrorEntry.find(filter).sort({ createdAt: -1 });
  res.status(200).json(errorEntries);
}

async function getErrorEntry(req, res) {
  validateId(req.params.id);
  const errorEntry = await ErrorEntry.findById(req.params.id);

  if (!errorEntry) {
    return res.status(404).json({ status: "error", message: "Error entry not found" });
  }

  res.status(200).json(errorEntry);
}

async function updateErrorEntry(req, res) {
  validateId(req.params.id);
  const fields = getWritableFields(req.body || {});

  if (Object.keys(fields).length === 0) {
    const error = new Error("At least one writable field is required");
    error.status = 400;
    throw error;
  }

  validateNonBlankFields(fields);

  const errorEntry = await ErrorEntry.findByIdAndUpdate(req.params.id, fields, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!errorEntry) {
    return res.status(404).json({ status: "error", message: "Error entry not found" });
  }

  res.status(200).json(errorEntry);
}

async function deleteErrorEntry(req, res) {
  validateId(req.params.id);
  const errorEntry = await ErrorEntry.findByIdAndDelete(req.params.id);

  if (!errorEntry) {
    return res.status(404).json({ status: "error", message: "Error entry not found" });
  }

  res.status(200).json({ status: "ok", message: "Error entry deleted" });
}

async function incrementSeenCount(req, res) {
  validateId(req.params.id);
  const errorEntry = await ErrorEntry.findByIdAndUpdate(
    req.params.id,
    { $inc: { seenCount: 1 } },
    { returnDocument: "after" },
  );

  if (!errorEntry) {
    return res.status(404).json({ status: "error", message: "Error entry not found" });
  }

  res.status(200).json(errorEntry);
}

module.exports = {
  createErrorEntry,
  listErrorEntries,
  getErrorEntry,
  updateErrorEntry,
  deleteErrorEntry,
  incrementSeenCount,
};
