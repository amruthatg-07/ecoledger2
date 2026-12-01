# First Admin account

1. Register an account through the normal signup page (Contributor is fine).
2. In MongoDB Atlas, open the EcoLedger database and the `users` collection.
3. Find the exact account by its normalized email address.
4. Update only its `role` field to `admin` (do not change the password hash or other fields).
5. Sign out, then sign back in and choose **Administrator** on the login page.

Example MongoDB shell command:

```javascript
db.users.updateOne(
  { email: "trusted-admin@example.com" },
  { $set: { role: "admin" } }
)
```

Never expose admin registration or share the database credentials.
