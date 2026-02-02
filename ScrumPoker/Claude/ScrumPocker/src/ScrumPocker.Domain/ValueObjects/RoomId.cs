namespace ScrumPocker.Domain.ValueObjects;

public readonly record struct RoomId
{
    public Guid Value { get; }

    public RoomId(Guid value)
    {
        if (value == Guid.Empty)
            throw new ArgumentException("RoomId cannot be empty", nameof(value));

        Value = value;
    }

    public static RoomId New() => new(Guid.NewGuid());

    public static RoomId Parse(string value) => new(Guid.Parse(value));

    public static bool TryParse(string value, out RoomId roomId)
    {
        if (Guid.TryParse(value, out var guid) && guid != Guid.Empty)
        {
            roomId = new RoomId(guid);
            return true;
        }
        roomId = default;
        return false;
    }

    public override string ToString() => Value.ToString();
}
