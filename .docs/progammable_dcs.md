# Programmable DCs v1 [Public]

<aside>
⚠️

This API will soon be **deprecated** and replaced by new DC APIs.

</aside>

# API

---

**PUT /v2/ext-send-direct-cast**

Sends a Direct Cast.

**Headers**

| Authorization | Bearer <API_KEY> |
| --- | --- |

**Parameters**

| recipientFid | the FID to send the Direct Cast to |
| --- | --- |
| message | the message to send (UTF-8 encoded, max 1024 characters) |
| idempotencyKey | idempotency key to safely retry with |

**Sample Request**

```bash
curl -X 'PUT' "https://api.warpcast.com/v2/ext-send-direct-cast" \
  -H'Authorization: Bearer <$your_api_key>' \
  -H'Content-Type: application/json' \
  --data-raw '{
  "recipientFid": 6841,
  "message": "this is a programmatic Direct Cast",
  "idempotencyKey": "ed3d9b95-5eed-475f-9c7d-58bdc3b9ac00"
}'
```

**Sample Response**

```jsx
{
  "result": {
    "success": true
  }
}
```

**Rate Limiting**

Up to 5 messages can be sent to a recipient per minute. Maximum of 5000 messages can be sent by the sender daily. There is currently no way to see the current rate limits within headers. A 429 will be returned once you hit the rate limit.

**Idempotency**

This endpoint support idempotency for safely retrying requests without accidentally performing the same operation twice. You must use an idempotency key—we recommend using either a V4 UUID or application specific key that uniquely maps to a message.

Note, the message and recipient FID are also used for idempotency. If any of these parameters change a new message will be sent.

**Opt-in** 

Currently there is no explicit opt-in mechanism for users. If a user is following the account they will receive the direct cast, otherwise they will receive it based on their [Direct Cast Request settings](https://www.notion.so/d42fa4dbd8d04664bbdabec0dbeb8dfa?pvs=21).

The endpoint will return a `403` if their permissions do no permit the DC to be delivered

We plan on adding explicit opt-in mechanism soon.

**Abuse**

Abuse will result in access to the endpoint revoked for your application. 

**Questions and feedback**

Post in [/fc-devs](https://warpcast.com/~/channel/fc-devs) and tag [@gabrielayuso.eth](https://warpcast.com/gabrielayuso) and [@gt](https://warpcast.com/gt)

Direct cast in the developer group chat

Direct cast [@gabrielayuso.eth](https://warpcast.com/~/inbox/create/834?text=gm) or [@gt](https://warpcast.com/~/inbox/create/302?text=gm)

# API Keys

---

Developers can generate an API key for programmable DCs at https://warpcast.com/~/developers/api-keys. 

![Screenshot 2024-05-09 at 12.27.07 PM.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/1ae150b5-547b-47f9-9f29-638305dbba7a/7f6aba2d-cceb-470a-85d4-bc82e4cbfae3/Screenshot_2024-05-09_at_12.27.07_PM.png)

Click “Create an API Key” to generate a new key, and enter a description and expiration date. Default expiration is 1 year from creation time.

![Screenshot 2024-05-09 at 12.31.25 PM.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/1ae150b5-547b-47f9-9f29-638305dbba7a/459586fa-b202-403c-bbf8-5b5de9cb7d36/d42ba453-e19d-4d05-a0da-0ce9975cb3da.png)

Your key will only be shown once, so make sure you copy it and save it somewhere secure. Developers should treat this key as a secret and [manage it appropriately](https://docs.stripe.com/keys-best-practices). Clicking “Copy API Key” in the dialog below will automatically copy your key to the clipboard.

![Screenshot 2024-05-09 at 12.31.43 PM.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/1ae150b5-547b-47f9-9f29-638305dbba7a/e3249938-842b-4d86-a66a-a709bbd6b0d1/ff35e3aa-c8bd-428f-a406-4c2ff5e3032a.png)

You can create and revoke keys from the developer dashboard. There is a soft limit of 50 API keys per user.