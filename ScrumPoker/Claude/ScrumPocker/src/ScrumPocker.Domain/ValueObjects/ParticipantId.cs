namespace ScrumPocker.Domain.ValueObjects;

public readonly record struct ParticipantId
{
    public Guid Value { get; }

    public ParticipantId(Guid value)
    {
        if (value == Guid.Empty)
            throw new ArgumentException("ParticipantId cannot be empty", nameof(value));

        Value = value;
    }

    public static ParticipantId New() => new(Guid.NewGuid());

    public static ParticipantId Parse(string value) => new(Guid.Parse(value));

    public static bool TryParse(string value, out ParticipantId participantId)
    {
        if (Guid.TryParse(value, out var guid) && guid != Guid.Empty)
        {
            participantId = new ParticipantId(guid);
            return true;
        }
        participantId = default;
        return false;
    }

    public override string ToString() => Value.ToString();
}
