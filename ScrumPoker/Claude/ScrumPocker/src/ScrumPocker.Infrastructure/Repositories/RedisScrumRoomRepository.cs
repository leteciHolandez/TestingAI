using System.Text.Json;
using Microsoft.Extensions.Options;
using ScrumPocker.Domain.Entities;
using ScrumPocker.Domain.Repositories;
using ScrumPocker.Domain.ValueObjects;
using ScrumPocker.Infrastructure.Configuration;
using StackExchange.Redis;

namespace ScrumPocker.Infrastructure.Repositories;

public class RedisScrumRoomRepository : IScrumRoomRepository
{
    private readonly IConnectionMultiplexer _redis;
    private readonly string _instanceName;
    private readonly JsonSerializerOptions _jsonOptions;

    public RedisScrumRoomRepository(IConnectionMultiplexer redis, IOptions<RedisOptions> options)
    {
        _redis = redis;
        _instanceName = options.Value.InstanceName;
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = false
        };
    }

    private string GetKey(RoomId id) => $"{_instanceName}room:{id}";

    public async Task<ScrumRoom?> GetByIdAsync(RoomId id, CancellationToken cancellationToken = default)
    {
        var db = _redis.GetDatabase();
        var json = await db.StringGetAsync(GetKey(id));

        if (json.IsNullOrEmpty)
            return null;

        var dto = JsonSerializer.Deserialize<ScrumRoomDto>(json!, _jsonOptions);
        return dto?.ToDomain();
    }

    public async Task SaveAsync(ScrumRoom room, CancellationToken cancellationToken = default)
    {
        var db = _redis.GetDatabase();
        var dto = ScrumRoomDto.FromDomain(room);
        var json = JsonSerializer.Serialize(dto, _jsonOptions);

        await db.StringSetAsync(GetKey(room.Id), json, TimeSpan.FromHours(24));
    }

    public async Task DeleteAsync(RoomId id, CancellationToken cancellationToken = default)
    {
        var db = _redis.GetDatabase();
        await db.KeyDeleteAsync(GetKey(id));
    }

    public async Task<bool> ExistsAsync(RoomId id, CancellationToken cancellationToken = default)
    {
        var db = _redis.GetDatabase();
        return await db.KeyExistsAsync(GetKey(id));
    }

    private class ScrumRoomDto
    {
        public string Id { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string AdminId { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public List<ParticipantDto> Participants { get; set; } = new();

        public static ScrumRoomDto FromDomain(ScrumRoom room)
        {
            return new ScrumRoomDto
            {
                Id = room.Id.ToString(),
                Name = room.Name,
                AdminId = room.AdminId.ToString(),
                CreatedAt = room.CreatedAt,
                Participants = room.Participants.Select(ParticipantDto.FromDomain).ToList()
            };
        }

        public ScrumRoom ToDomain()
        {
            var participants = Participants.Select(p => p.ToDomain()).ToList();
            return ScrumRoom.Restore(
                RoomId.Parse(Id),
                Name,
                ParticipantId.Parse(AdminId),
                CreatedAt,
                participants
            );
        }
    }

    private class ParticipantDto
    {
        public string Id { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string? Vote { get; set; }
        public DateTime JoinedAt { get; set; }
        public bool IsAdmin { get; set; }

        public static ParticipantDto FromDomain(Participant participant)
        {
            return new ParticipantDto
            {
                Id = participant.Id.ToString(),
                Name = participant.Name,
                Vote = participant.Vote.Value,
                JoinedAt = participant.JoinedAt,
                IsAdmin = participant.IsAdmin
            };
        }

        public Participant ToDomain()
        {
            var vote = string.IsNullOrEmpty(Vote) ? Domain.ValueObjects.Vote.Empty : Domain.ValueObjects.Vote.Create(Vote);
            return Participant.Restore(
                ParticipantId.Parse(Id),
                Name,
                vote,
                JoinedAt,
                IsAdmin
            );
        }
    }
}
