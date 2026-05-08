function toId(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  obj.id = String(obj._id);
  delete obj._id;
  delete obj.__v;
  return obj;
}

function stripSensitiveUser(user) {
  const u = toId(user);
  if (!u) return u;
  delete u.passwordHash;
  return u;
}

module.exports = { toId, stripSensitiveUser };
