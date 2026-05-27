USE PickleballBooking;
GO

IF COL_LENGTH(N'dbo.Users', N'ProfileType') IS NULL
BEGIN
    ALTER TABLE dbo.Users
        ADD ProfileType NVARCHAR(20) NOT NULL CONSTRAINT DF_Users_ProfileType DEFAULT N'Player';
END;
GO

IF COL_LENGTH(N'dbo.Users', N'Bio') IS NULL
BEGIN
    ALTER TABLE dbo.Users ADD Bio NVARCHAR(500) NULL;
END;
GO

IF COL_LENGTH(N'dbo.Users', N'HomeCourt') IS NULL
BEGIN
    ALTER TABLE dbo.Users ADD HomeCourt NVARCHAR(120) NULL;
END;
GO

IF COL_LENGTH(N'dbo.Users', N'AvailabilityNote') IS NULL
BEGIN
    ALTER TABLE dbo.Users ADD AvailabilityNote NVARCHAR(160) NULL;
END;
GO

IF OBJECT_ID(N'dbo.FriendRequests', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.FriendRequests (
        FriendRequestId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_FriendRequests PRIMARY KEY,
        RequesterUserId INT NOT NULL,
        AddresseeUserId INT NOT NULL,
        Status NVARCHAR(20) NOT NULL CONSTRAINT DF_FriendRequests_Status DEFAULT N'pending',
        CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_FriendRequests_CreatedAt DEFAULT SYSUTCDATETIME(),
        RespondedAt DATETIME2(0) NULL,
        CONSTRAINT FK_FriendRequests_Requester FOREIGN KEY (RequesterUserId)
            REFERENCES dbo.Users (UserId),
        CONSTRAINT FK_FriendRequests_Addressee FOREIGN KEY (AddresseeUserId)
            REFERENCES dbo.Users (UserId),
        CONSTRAINT CK_FriendRequests_Status CHECK (Status IN (N'pending', N'accepted', N'declined')),
        CONSTRAINT CK_FriendRequests_NotSelf CHECK (RequesterUserId <> AddresseeUserId)
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_FriendRequests_Direction')
BEGIN
    CREATE UNIQUE INDEX UX_FriendRequests_Direction
    ON dbo.FriendRequests (RequesterUserId, AddresseeUserId);
END;
GO

MERGE dbo.Users AS target
USING (
    VALUES
        (N'Maya Santos', N'maya.coach@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Competitive', N'Coach', N'Drill-focused coach helping players build cleaner footwork and smarter kitchen play.', N'Thunderstrike Arena', N'Weekday mornings'),
        (N'Jordan Lee', N'jordan.player@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Intermediate', N'Player', N'Doubles player looking for consistent rally partners and league teammates.', N'Neon Rally Court', N'Evenings after 6 PM'),
        (N'Rina Cruz', N'rina.coach@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Advanced', N'Coach', N'Strategy coach for newer players who want better shot selection under pressure.', N'Eclipse Court', N'Saturday clinics'),
        (N'Andre Miller', N'andre.player@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Beginner', N'Player', N'New player building confidence through casual games and friendly meetups.', N'Skyline Courts', N'Weekend afternoons')
) AS source (FullName, Email, PasswordHash, SkillLevel, ProfileType, Bio, HomeCourt, AvailabilityNote)
ON LOWER(target.Email) = LOWER(source.Email)
WHEN NOT MATCHED THEN
    INSERT (FullName, Email, PasswordHash, SkillLevel, ProfileType, Bio, HomeCourt, AvailabilityNote)
    VALUES (source.FullName, source.Email, source.PasswordHash, source.SkillLevel, source.ProfileType, source.Bio, source.HomeCourt, source.AvailabilityNote);
GO

SELECT
    (SELECT COUNT(*) FROM dbo.Users) AS UserCount,
    (SELECT COUNT(*) FROM dbo.FriendRequests) AS FriendRequestCount;
GO
