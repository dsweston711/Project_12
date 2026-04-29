# Specification Document

Please fill out this document to reflect your team's project. This is a living document and will need to be updated regularly. You may also remove any section to its own document (e.g. a separate standards and conventions document), however you must keep the header and provide a link to that other document under the header.

Also, be sure to check out the Wiki for information on how to maintain your team's requirements.

## TeamName

**TimeCoin** (Project_12)

### Project Abstract

<!--A one paragraph summary of what the software will do.-->

*TimeCoin* is a time-based cryptocurrency platform designed for UW-Madison students to exchange services within their campus community. Students register for an account secured with mandatory two-factor authentication, receive a TimeCoin wallet, and access a service marketplace to post or purchase offerings such as tutoring, coding help, or other skills. Coin balances are derived from a blockchain ledger in which each transfer is hashed, grouped into blocks by a scheduled block assembler, and committed to the chain. The platform supports peer-to-peer transfers, marketplace purchases, click-based coin mining with supply-based halving, and a staking system for wallet validators.

## Key Features of *TimeCoin*

- **Accounts & Authentication**
  - Secure registration and login
  - Mandatory two-factor authentication (TOTP via Google Authenticator / Authy)
  - JWT-secured sessions

- **Wallet & Dashboard**
  - Available, staked, and total TimeCoin balance
  - 30-day coin price history chart
  - Stake and unstake TimeCoins
  - Recent transaction summary with status badges

- **Service Marketplace**
  - Post, edit, and remove listings (title, description, price, category, image)
  - Browse active listings with filters: category, price range, keyword search, and sort order
  - Purchase listings with real-time balance validation and confirmation modal

- **Coin Economy**
  - Buy and sell TimeCoin directly on the marketplace
  - Peer-to-peer transfers with optional memo and network fee

- **Mining**
  - Click-based coin minting with a 10-second cooldown
  - Clicks are batched and flushed into coinbase transactions on a scheduled interval
  - Supply-based halving reduces rewards as circulating supply grows

- **Blockchain & Block Explorer**
  - Transactions are confirmed into blocks via the block assembler
  - Browse blocks and inspect linked transactions by block height or hash
  - Full paginated transaction history per wallet

### Customer

The primary customers of *TimeCoin* are University of Wisconsin-Madison students who are wanting to exhange services within our campus community. Many students have valuable skills to share with others, but don't have a platform that can reliably outsource them. Likewise, there are many students who need academic accomodations who don't know where to find it outside of university offered sessions. 

By using time as the main unit of value in our system, we are effectively buying students more time. Making our platform beneficial for those who need academic support and don't have the time to make university help sessions, or students that have time on their hands and skills that are marketable.

### Specification

<!--A detailed specification of the system. UML, or other diagrams, such as finite automata, or other appropriate specification formalisms, are encouraged over natural language.-->

<!--Include sections, for example, illustrating the database architecture (with, for example, an ERD).-->

<!--Included below are some sample diagrams, including some example tech stack diagrams.-->

#### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 (Create React App / React Scripts) |
| Backend | Java 21 with Spring Boot 4.0.2 |
| Database | MySQL 8.0 (Dockerized) |
| Test Database | H2 (in-memory) |
| Authentication | JWT via `jjwt` 0.13.0, BCrypt password hashing |
| Security | Spring Security, Bucket4j (rate limiting) |
| ORM | Hibernate / Spring Data JPA |
| Build Tool | Gradle (backend), npm (frontend) |
| Containerization | Docker & Docker Compose |
| Testing | JUnit 5 + Mockito (backend), Jest + React Testing Library (frontend) |

```mermaid
flowchart RL
subgraph Docker Compose
    subgraph Front End
        A(React 19)
    end

    subgraph Back End
        B(Java 21 / Spring Boot 4.0.2)
    end

    subgraph Database
        C[(MySQL 8.0)]
    end
end

A <-->|"REST API (JWT)"| B
B <--> C
```



#### Database

```mermaid
---
title: TimeCoin Database Overview
---
erDiagram
    users ||--|| wallets : owns
    users ||--o{ listings : creates
    users ||--o{ refresh_tokens : has
    wallets ||--o| validators : "can register as"
    wallets ||--o{ staking_events : logs
    wallets ||--o| mining_accumulator : tracks
    blocks ||--o{ transactions : confirms
    blocks ||--o{ block_transactions : contains
    transactions ||--o{ block_transactions : maps

    users {
        int id PK
        string username
        string email
        string password_hash
        string two_factor_secret
        boolean two_factor_enabled
        timestamp created_at
    }

    wallets {
        int id PK
        int user_id FK
        string wallet_address
        string public_key
        decimal coin_balance
        timestamp created_at
    }

    coins {
        int id PK
        decimal total_supply
        decimal circulating_supply
        decimal current_price
        timestamp updated_at
    }

    price_history {
        int id PK
        decimal price
        timestamp recorded_at
    }

    listings {
        int id PK
        int seller_id FK
        string title
        text description
        decimal price
        string category
        enum status
        string image_url
        timestamp created_at
    }

    transactions {
        int id PK
        string sender_address
        string receiver_address
        decimal amount
        int user_id
        string symbol
        enum transaction_type
        decimal price_at_time
        decimal total_usd
        decimal fee
        int nonce
        timestamp timestamp
        string transaction_hash
        enum status
        int block_id FK
    }

    blocks {
        int id PK
        int block_height
        string previous_hash
        string block_hash
        string validator_address
        timestamp timestamp
        int transaction_count
        enum status
    }

    block_transactions {
        int id PK
        int block_id FK
        int transaction_id FK
    }

    validators {
        int id PK
        string wallet_address FK
        decimal staked_amount
        enum status
        timestamp joined_at
        timestamp last_selected_at
    }

    staking_events {
        int id PK
        string wallet_address FK
        enum event_type
        decimal amount
        timestamp created_at
    }

    refresh_tokens {
        int id PK
        string token
        int user_id FK
        timestamp expires_at
        timestamp created_at
    }

    mining_accumulator {
        string wallet_address PK
        int click_count
        timestamp window_start
        timestamp last_mined_at
    }
```

#### Class Diagram

```mermaid
---
title: Class Diagram - TimeCoin
---
classDiagram
    class User {
        +Integer id
        +String username
        +String email
        +String passwordHash
        +LocalDateTime createdAt
    }

    class Wallet {
        +Integer id
        +Integer userId
        +String walletAddress
        +String publicKey
        +BigDecimal coinBalance
        +LocalDateTime createdAt
    }

    class Coin {
        +Long id
        +BigDecimal totalSupply
        +BigDecimal circulatingSupply
        +BigDecimal currentPrice
        +LocalDateTime updatedAt
    }

    class Listing {
        +Integer id
        +Integer sellerId
        +String title
        +String description
        +BigDecimal price
        +String category
        +Status status
        +String imageUrl
        +LocalDateTime createdAt
    }

    class Transaction {
        +Integer id
        +String senderAddress
        +String receiverAddress
        +BigDecimal amount
        +BigDecimal fee
        +Integer nonce
        +String transactionHash
        +Status status
        +Integer blockId
        +TransactionType transactionType
    }

    class Block {
        +Integer id
        +Integer blockHeight
        +String previousHash
        +String blockHash
        +String validatorAddress
        +Integer transactionCount
        +Status status
    }

    class BlockTransaction {
        +Integer id
        +Integer blockId
        +Integer transactionId
    }

    class Validator {
        +Integer id
        +String walletAddress
        +BigDecimal stakedAmount
        +Status status
        +LocalDateTime joinedAt
        +LocalDateTime lastSelectedAt
    }

    class StakingEvent {
        +Integer id
        +String walletAddress
        +EventType eventType
        +BigDecimal amount
        +LocalDateTime createdAt
    }

    User "1" --> "1" Wallet : owns
    User "1" --> "0..*" Listing : creates
    Wallet "1" --> "0..*" Transaction : sends/receives
    Wallet "1" --> "0..*" Validator : stakes as
    Wallet "1" --> "0..*" StakingEvent : logs
    Block "1" --> "0..*" BlockTransaction : contains
    Transaction "1" --> "0..*" BlockTransaction : included in
    Transaction "0..*" --> "1" Block : confirmed in
```

#### Flowchart

```mermaid
---
title: TimeCoin Program Flowchart
---
graph TD;
    Start([Start]) --> Register[/Register Account/]
    Register --> Login[Login]
    Login --> JWT[Receive JWT Token]
    JWT --> Dashboard{What would you like to do?}

    Dashboard -->|Browse Marketplace| ViewListings[View Active Listings]
    Dashboard -->|Sell a Service| CreateListing[/Create Listing/]
    Dashboard -->|Transfer Coins| Transfer[Submit Blockchain Transfer]
    Dashboard -->|Buy TimeCoin| BuyCoin[Purchase TC via Coin API]

    ViewListings --> SelectListing[Select a Listing]
    SelectListing --> CheckFunds{Sufficient Balance?}
    CheckFunds -->|No| InsufficientFunds[Insufficient Funds]
    InsufficientFunds --> Dashboard
    CheckFunds -->|Yes| Purchase[/Purchase Listing/]
    Purchase --> DebitBuyer[Debit Buyer Wallet]
    DebitBuyer --> CreditSeller[Credit Seller Wallet]
    CreditSeller --> RecordPending[Record PENDING Transaction]
    RecordPending --> MarkSold[Mark Listing as SOLD]
    MarkSold --> Dashboard

    CreateListing --> SetDetails[/Enter Title, Description, Price/]
    SetDetails --> ActiveListing([Listing is ACTIVE in Marketplace])

    Transfer --> ValidateBalance{Sufficient Balance?}
    ValidateBalance -->|No| RejectTransfer[400 Insufficient Funds]
    RejectTransfer --> Dashboard
    ValidateBalance -->|Yes| EnqueueMempool[Enqueue in Mempool as PENDING]
    EnqueueMempool --> AssembleBlock[Block Assembler picks up PENDING]
    AssembleBlock --> Confirmed([Transaction CONFIRMED in Block])

    BuyCoin --> UpdateWallet[Update Wallet Balance]
    UpdateWallet --> Dashboard

    Dashboard -->|Mine TimeCoin| MiningCenter[Visit Mining Center]
    MiningCenter --> ClickMint[Click MINT TIME]
    ClickMint --> CooldownCheck{Cooldown Active?}
    CooldownCheck -->|Yes| MiningCenter
    CooldownCheck -->|No| BufferClick[Buffer Click in Accumulator]
    BufferClick --> MiningCenter
    BufferClick -.->|Scheduled flush| CoinbaseTx[Coinbase Transaction Created]
    CoinbaseTx --> BalanceUpdated([Miner Balance Updated])
    BalanceUpdated --> Dashboard
```

#### Behavior

```mermaid
---
title: State Diagram - TimeCoin
---
stateDiagram-v2
    [*] --> Validating : transaction submitted
    Validating --> Rejected : insufficient funds
    Validating --> Pending : validation passed
    Pending --> Confirmed : assembled into block
    Pending --> Rejected : assembly error
    Confirmed --> [*]
    Rejected --> [*]
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User (Buyer)
    participant F as Frontend
    participant B as Backend API
    participant A as AuthFilter
    participant LS as ListingService
    participant TVS as TransactionValidationService
    participant BS as BalanceService
    participant TS as TransactionService
    participant MS as MempoolService
    participant DB as Database

    U->>F: Click "Purchase"
    F->>B: POST /api/listings/{id}/purchase
    B->>A: Validate JWT

    alt Invalid or missing JWT
        A-->>F: 401 Unauthorized
        F-->>U: Show "Unauthorized"
    else Valid JWT
        A-->>B: Extract userId from token
        B->>LS: purchaseListing(listingId, buyerUserId)
        LS->>DB: Load listing

        alt Listing not ACTIVE or self-purchase
            LS-->>B: 400 Bad Request
            B-->>F: 400 Bad Request
            F-->>U: Show error
        else Listing ACTIVE
            LS->>DB: Load buyer wallet
            LS->>TVS: validateBalance(address, price, fee)
            TVS->>BS: getSpendableBalance(address)
            BS->>DB: Sum confirmed transactions, deduct pending outgoing
            BS-->>TVS: spendable balance
            TVS-->>LS: valid or InsufficientFundsException

            alt Insufficient funds
                LS-->>B: 400 Bad Request
                B-->>F: 400 Bad Request
                F-->>U: Show "Insufficient Funds"
            else Sufficient funds
                LS->>DB: Load seller wallet
                LS->>TS: createMarketplaceTransaction(buyer, seller, amount)
                TS->>MS: enqueueValidatedTransaction(transaction)
                MS->>DB: Save PENDING transaction
                MS-->>TS: saved transaction
                TS-->>LS: transaction hash
                LS->>DB: Mark listing as SOLD
                LS-->>B: Return transaction hash
                B-->>F: 200 OK with tx hash
                F-->>U: Show confirmation
            end
        end
    end
```
### Standards & Conventions

<!--This is a link to a seperate coding conventions document / style guide-->
[Style Guide & Conventions](STYLE.md)
