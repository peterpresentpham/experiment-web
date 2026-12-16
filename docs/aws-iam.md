```mermaid
flowchart TD
    p4["`Policy1<br/><span style='font-size:12px'>(*identity-based*)</span>`"]
    p1["`Policy2<br/><span style='font-size:12px'>(*identity-based*)</span>`"]
    p3["`Policy3<br/><span style='font-size:12px'>(*identity-based*)</span>`"]
    p2["`Policy4<br/><span style='font-size:12px'>(*identity-based*)</span>`"]
    g1(["Group1"])
    g3(["Group3"])
    g2(["Group2"])
    u1["IAM user1"]
    u2["IAM user2"]
    u3["IAM user3"]
    u4["IAM user4"]
    p4 --> u1
    p1 --> g1
    p3 --> g3
    p2 --> g2
    g1 -.-|"thành viên"| u1
    g1 -.-|"thành viên"| u2
    g3 -.-|"thành viên"| u2
    g3 -.-|"thành viên"| u3
    g2 -.-|"thành viên"| u3
    g2 -.-|"thành viên"| u4
    classDef group fill:transparent,stroke-dasharray:6 4
    class g1,g2,g3 group
```
