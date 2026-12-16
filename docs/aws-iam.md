# AWS IAM: user, group và policy

## 1. Mô hình chung

```mermaid
flowchart LR
    policy["📄 Policy<br/>(AWS managed, customer managed, inline)"]
    group(["👥 IAM group"])
    user["👤 IAM user"]
    role{{"🎭 IAM role"}}
    service["⚙️ AWS service<br/>(EC2, Lambda…)"]

    policy -->|gắn vào| group
    policy -->|gắn vào| user
    policy -->|gắn vào| role
    group -.->|gồm nhiều| user
    user -.->|assume| role
    service -.->|assume| role

    classDef policy fill:#fef3c7,stroke:#d97706,color:#111
    classDef group fill:#dbeafe,stroke:#2563eb,color:#111
    classDef user fill:#dcfce7,stroke:#16a34a,color:#111
    classDef role fill:#f3e8ff,stroke:#9333ea,color:#111
    class policy policy
    class group group
    class user,service user
    class role role
```

- Group **chỉ chứa user**: không chứa group khác, không chứa role.
- Một user **thuộc được nhiều group**.
- Policy gắn được vào user, group hoặc role. User **thừa hưởng** policy của mọi group nó thuộc.

## 2. Ví dụ

Nét liền: policy gắn vào đâu. Nét chấm: group gồm những user nào.

```mermaid
flowchart TB
    p4["Policy4"]
    p1["Policy1"]
    p3["Policy3"]
    p2["Policy2"]
    g1(["Group1"])
    g3(["Group3"])
    g2(["Group2"])
    u1["IAM user1"]
    u2["IAM user2"]
    u3["IAM user3"]
    u4["IAM user4"]

    p1 --> g1
    p3 --> g3
    p2 --> g2

    g1 -.-> u1
    g1 -.-> u2
    g3 -.-> u2
    g3 -.-> u3
    g2 -.-> u3
    g2 -.-> u4

    p4 --> u1

    classDef policy fill:#fef3c7,stroke:#d97706,color:#111
    classDef group fill:#dbeafe,stroke:#2563eb,color:#111
    classDef user fill:#dcfce7,stroke:#16a34a,color:#111
    class p1,p2,p3,p4 policy
    class g1,g2,g3 group
    class u1,u2,u3,u4 user
```

## 3. Quyền thực tế của từng user

| User      | Thuộc group    | Policy nhận được | Từ đâu                |
| --------- | -------------- | ---------------- | --------------------- |
| IAM user1 | Group1         | Policy1, Policy4 | Group1, gắn trực tiếp |
| IAM user2 | Group1, Group3 | Policy1, Policy3 | Group1, Group3        |
| IAM user3 | Group3, Group2 | Policy3, Policy2 | Group3, Group2        |
| IAM user4 | Group2         | Policy2          | Group2                |

Quyền thực tế là **hợp** của tất cả policy user nhận được. Nếu có policy nào ghi `Deny` rõ ràng thì `Deny` thắng mọi `Allow`.
