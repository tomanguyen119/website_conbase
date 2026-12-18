using ConbaseWeb.Api.Security;

namespace ConbaseWeb.Api.Tests;

public sealed class PasswordTests
{
    [Fact]
    public void Hash_verifies_and_is_salted()
    {
        var a = Passwords.Hash("Correct#Horse9"); var b = Passwords.Hash("Correct#Horse9");
        Assert.NotEqual(a, b);
        Assert.True(Passwords.Verify("Correct#Horse9", a));
        Assert.False(Passwords.Verify("correct#horse9", a));
        Assert.False(Passwords.Verify("x", "garbage"));
    }

    [Theory]
    [InlineData("short1!A", false)]
    [InlineData("alllowercase123!", false)]
    [InlineData("Str0ng#Password", true)]
    public void Strength_policy(string p, bool ok) => Assert.Equal(ok, Passwords.IsStrong(p));
}
