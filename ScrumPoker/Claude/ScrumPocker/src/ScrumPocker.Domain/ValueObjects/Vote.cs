namespace ScrumPocker.Domain.ValueObjects;

public readonly record struct Vote
{
    private static readonly HashSet<string> ValidValues = new()
    {
        "0.5", "1", "3", "5", "8", "15", "∞", "?"
    };

    public string? Value { get; }

    public bool HasVoted => Value is not null;

    private Vote(string? value)
    {
        Value = value;
    }

    public static Vote Empty => new(null);

    public static Vote Create(string value)
    {
        if (!ValidValues.Contains(value))
            throw new ArgumentException($"Invalid vote value: {value}. Valid values are: {string.Join(", ", ValidValues)}", nameof(value));

        return new Vote(value);
    }

    public static bool TryCreate(string value, out Vote vote)
    {
        if (ValidValues.Contains(value))
        {
            vote = new Vote(value);
            return true;
        }
        vote = Empty;
        return false;
    }

    public override string ToString() => Value ?? "Not voted";
}
