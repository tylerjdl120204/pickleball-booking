SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF DB_ID(N'PickleballBooking') IS NULL
BEGIN
    CREATE DATABASE PickleballBooking;
END;
GO

USE PickleballBooking;
GO

IF OBJECT_ID(N'dbo.FriendRequests', N'U') IS NOT NULL DROP TABLE dbo.FriendRequests;
IF OBJECT_ID(N'dbo.Bookings', N'U') IS NOT NULL DROP TABLE dbo.Bookings;
IF OBJECT_ID(N'dbo.CourtAmenities', N'U') IS NOT NULL DROP TABLE dbo.CourtAmenities;
IF OBJECT_ID(N'dbo.Courts', N'U') IS NOT NULL DROP TABLE dbo.Courts;
IF OBJECT_ID(N'dbo.Users', N'U') IS NOT NULL DROP TABLE dbo.Users;
GO

CREATE TABLE dbo.Users (
    UserId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    FullName NVARCHAR(120) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    SkillLevel NVARCHAR(40) NULL,
    ProfileType NVARCHAR(20) NOT NULL CONSTRAINT DF_Users_ProfileType DEFAULT N'Player',
    Bio NVARCHAR(500) NULL,
    HomeCourt NVARCHAR(120) NULL,
    AvailabilityNote NVARCHAR(160) NULL,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT CK_Users_ProfileType CHECK (ProfileType IN (N'Player', N'Coach'))
);
GO

CREATE TABLE dbo.Courts (
    CourtId INT NOT NULL CONSTRAINT PK_Courts PRIMARY KEY,
    Name NVARCHAR(120) NOT NULL,
    CourtType NVARCHAR(40) NOT NULL,
    Surface NVARCHAR(80) NOT NULL,
    PricePerHour DECIMAL(8,2) NOT NULL,
    Rating DECIMAL(2,1) NOT NULL,
    ImageKey NVARCHAR(60) NOT NULL,
    Description NVARCHAR(1000) NOT NULL,
    MaxPlayers INT NOT NULL,
    AvailableStartHour TINYINT NOT NULL,
    AvailableEndHour TINYINT NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Courts_IsActive DEFAULT 1,
    CONSTRAINT CK_Courts_Price CHECK (PricePerHour >= 0),
    CONSTRAINT CK_Courts_Rating CHECK (Rating >= 0 AND Rating <= 5),
    CONSTRAINT CK_Courts_MaxPlayers CHECK (MaxPlayers > 0),
    CONSTRAINT CK_Courts_AvailableHours CHECK (
        AvailableStartHour >= 0
        AND AvailableStartHour <= 23
        AND AvailableEndHour >= 1
        AND AvailableEndHour <= 24
        AND AvailableStartHour < AvailableEndHour
    )
);
GO

CREATE TABLE dbo.CourtAmenities (
    CourtAmenityId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_CourtAmenities PRIMARY KEY,
    CourtId INT NOT NULL,
    AmenityName NVARCHAR(80) NOT NULL,
    CONSTRAINT FK_CourtAmenities_Courts FOREIGN KEY (CourtId)
        REFERENCES dbo.Courts (CourtId)
        ON DELETE CASCADE,
    CONSTRAINT UQ_CourtAmenities UNIQUE (CourtId, AmenityName)
);
GO

CREATE TABLE dbo.Bookings (
    BookingId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Bookings PRIMARY KEY,
    UserId INT NULL,
    CourtId INT NOT NULL,
    BookingDate DATE NOT NULL,
    StartHour TINYINT NOT NULL,
    Players INT NOT NULL,
    Status NVARCHAR(20) NOT NULL CONSTRAINT DF_Bookings_Status DEFAULT N'upcoming',
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Bookings_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Bookings_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users (UserId),
    CONSTRAINT FK_Bookings_Courts FOREIGN KEY (CourtId)
        REFERENCES dbo.Courts (CourtId),
    CONSTRAINT CK_Bookings_StartHour CHECK (StartHour >= 0 AND StartHour <= 23),
    CONSTRAINT CK_Bookings_Players CHECK (Players > 0),
    CONSTRAINT CK_Bookings_Status CHECK (Status IN (N'upcoming', N'completed', N'cancelled'))
);
GO

CREATE UNIQUE INDEX UX_Bookings_Court_Date_StartHour_Active
ON dbo.Bookings (CourtId, BookingDate, StartHour)
WHERE Status <> N'cancelled';
GO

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
GO

CREATE UNIQUE INDEX UX_FriendRequests_Direction
ON dbo.FriendRequests (RequesterUserId, AddresseeUserId);
GO

INSERT INTO dbo.Courts
    (CourtId, Name, CourtType, Surface, PricePerHour, Rating, ImageKey, Description, MaxPlayers, AvailableStartHour, AvailableEndHour)
VALUES
    (1, N'Thunderstrike Arena', N'Indoor', N'Cushioned Acrylic', 45.00, 4.9, N'court-1', N'Our premier indoor arena featuring tournament-grade cushioned acrylic and a state-of-the-art sound system. Perfect for competitive play and league nights.', 4, 0, 24),
    (2, N'Neon Rally Court', N'Indoor', N'Sport Court Tiles', 40.00, 4.7, N'court-2', N'Play under vibrant neon-accented lighting on premium sport court tiles. The built-in ball machine makes solo practice sessions a breeze.', 4, 0, 24),
    (3, N'Summit Smash Center', N'Outdoor', N'Concrete', 30.00, 4.5, N'court-3', N'A covered outdoor court with panoramic hilltop views and ample spectator seating. Great for weekend doubles tournaments.', 4, 0, 24),
    (4, N'Velocity Pavilion', N'Outdoor', N'Cushioned Acrylic', 35.00, 4.6, N'court-4', N'A fast-play outdoor pavilion with cushioned acrylic surfacing that reduces joint strain. On-site pro shop stocks all your gear needs.', 4, 0, 24),
    (5, N'Eclipse Court', N'Indoor', N'Sport Court Tiles', 50.00, 4.8, N'court-5', N'Our most luxurious indoor court with full climate control, surround sound, and professional-grade ball machines. The ultimate pickleball experience.', 4, 0, 24),
    (6, N'Skyline Courts', N'Outdoor', N'Concrete', 25.00, 4.2, N'court-6', N'Open-air courts with stunning skyline views and crisp LED lighting for evening play. An affordable option for casual games and pickup matches.', 4, 0, 24);
GO

INSERT INTO dbo.CourtAmenities (CourtId, AmenityName)
VALUES
    (1, N'LED Lighting'), (1, N'Spectator Seating'), (1, N'Climate Controlled'), (1, N'Sound System'), (1, N'Pro Shop'),
    (2, N'LED Lighting'), (2, N'Sound System'), (2, N'Ball Machine'), (2, N'Water Station'), (2, N'Climate Controlled'),
    (3, N'LED Lighting'), (3, N'Spectator Seating'), (3, N'Water Station'), (3, N'Covered'),
    (4, N'LED Lighting'), (4, N'Pro Shop'), (4, N'Water Station'), (4, N'Spectator Seating'), (4, N'Covered'),
    (5, N'LED Lighting'), (5, N'Climate Controlled'), (5, N'Ball Machine'), (5, N'Sound System'), (5, N'Water Station'), (5, N'Spectator Seating'),
    (6, N'LED Lighting'), (6, N'Water Station'), (6, N'Spectator Seating');
GO

INSERT INTO dbo.Users
    (FullName, Email, PasswordHash, SkillLevel, ProfileType, Bio, HomeCourt, AvailabilityNote)
VALUES
    (N'Maya Santos', N'maya.coach@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Competitive', N'Coach', N'Drill-focused coach helping players build cleaner footwork and smarter kitchen play.', N'Thunderstrike Arena', N'Weekday mornings'),
    (N'Jordan Lee', N'jordan.player@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Intermediate', N'Player', N'Doubles player looking for consistent rally partners and league teammates.', N'Neon Rally Court', N'Evenings after 6 PM'),
    (N'Rina Cruz', N'rina.coach@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Advanced', N'Coach', N'Strategy coach for newer players who want better shot selection under pressure.', N'Eclipse Court', N'Saturday clinics'),
    (N'Andre Miller', N'andre.player@example.com', N'$2b$12$KkV77FHb7gMsZT5G/VsHvOf3r6zMVsvP5.O6YynsJCnimb.W2RnTC', N'Beginner', N'Player', N'New player building confidence through casual games and friendly meetups.', N'Skyline Courts', N'Weekend afternoons');
GO

CREATE OR ALTER VIEW dbo.vwCourtDetails AS
SELECT
    c.CourtId,
    c.Name,
    c.CourtType,
    c.Surface,
    c.PricePerHour,
    c.Rating,
    c.ImageKey,
    c.Description,
    c.MaxPlayers,
    c.AvailableStartHour,
    c.AvailableEndHour,
    STRING_AGG(ca.AmenityName, N', ') WITHIN GROUP (ORDER BY ca.AmenityName) AS Amenities
FROM dbo.Courts c
LEFT JOIN dbo.CourtAmenities ca ON ca.CourtId = c.CourtId
GROUP BY
    c.CourtId,
    c.Name,
    c.CourtType,
    c.Surface,
    c.PricePerHour,
    c.Rating,
    c.ImageKey,
    c.Description,
    c.MaxPlayers,
    c.AvailableStartHour,
    c.AvailableEndHour;
GO

SELECT
    DB_NAME() AS DatabaseName,
    (SELECT COUNT(*) FROM dbo.Courts) AS CourtCount,
    (SELECT COUNT(*) FROM dbo.CourtAmenities) AS AmenityCount,
    (SELECT COUNT(*) FROM dbo.Bookings) AS BookingCount;
GO
